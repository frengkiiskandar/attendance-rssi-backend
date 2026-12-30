import { attendanceConfig } from "../config/attendanceConfig.js";

// Mengubah HH:mm menjadi menit
const toMinutes = (time) => {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
};

// Membaca tanggal Excel DD/MM/YYYY HH:mm:ss
const parseAttendanceDate = (value) => {
  if (value instanceof Date) return value;

  const [datePart, timePart] = String(value).trim().split(" ");

  if (!datePart || !timePart) {
    throw new Error(`Format waktu absensi tidak valid: ${value}`);
  }

  const [day, month, year] = datePart.split("/").map(Number);
  const [hour, minute, second] = timePart.split(":").map(Number);

  const date = new Date(year, month - 1, day, hour, minute, second);

  if (isNaN(date.getTime())) {
    throw new Error(`Format waktu absensi tidak valid: ${value}`);
  }

  return date;
};

// Mengambil jam dari tanggal
const getTime = (value) => {
  const date = parseAttendanceDate(value);

  return `${String(date.getHours()).padStart(2, "0")}:${String(
    date.getMinutes(),
  ).padStart(2, "0")}`;
};

// Mengecek departemen kantor
const isOfficeDepartment = (department) => {
  if (!department) return false;

  return attendanceConfig.officeDepartments.some(
    (item) => item.toLowerCase() === String(department).trim().toLowerCase(),
  );
};

const isPoliklinik = (departemen) =>
  String(departemen || "")
    .trim()
    .toUpperCase() === "POLIKLINIK";

const getOfficeSchedule = (attendance) => {
  const date = parseAttendanceDate(attendance.waktuAbsensi);

  const isSaturday = date.getDay() === 6;

  return {
    ...attendanceConfig.office,
    end: isSaturday
      ? attendanceConfig.office.saturdayEnd
      : attendanceConfig.office.end,
  };
};

// Mengidentifikasi shift berdasarkan jam masuk

const identifyShift = (time, department) => {
  const currentMinutes = toMinutes(time);

  // Tentukan sumber jadwal berdasarkan departemen
  const schedules = isPoliklinik(department)
    ? attendanceConfig.poliklinik
    : attendanceConfig.shifts;

  const candidates = Object.entries(schedules)
    .filter(([_, shift]) => {
      const start = toMinutes(shift.identificationStart);
      const end = toMinutes(shift.identificationEnd);

      return currentMinutes >= start && currentMinutes <= end;
    })
    .map(([shiftName, shift]) => ({
      nama: shiftName,
      ...shift,
    }));

  // Tidak ada jadwal yang cocok
  if (candidates.length === 0) return null;

  // Jika hanya satu jadwal yang cocok
  if (candidates.length === 1) return candidates[0];

  // Jika jadwal bertumpuk, pilih jadwal dengan jam masuk terdekat
  candidates.sort(
    (a, b) =>
      Math.abs(currentMinutes - toMinutes(a.start)) -
      Math.abs(currentMinutes - toMinutes(b.start)),
  );

  // Jika jaraknya sama, jangan menebak
  if (
    Math.abs(currentMinutes - toMinutes(candidates[0].start)) ===
    Math.abs(currentMinutes - toMinutes(candidates[1].start))
  ) {
    return null;
  }

  return candidates[0];
};

// Menghitung keterlambatan
const calculateLateness = (actualTime, scheduledTime) => {
  const actual = toMinutes(actualTime);
  const scheduled = toMinutes(scheduledTime);

  const difference = Math.max(0, actual - scheduled);

  return {
    menitTerlambat:
      difference > attendanceConfig.toleranceMinutes ? difference : 0,
  };
};

// Menghitung selisih waktu dengan memperhitungkan pergantian hari
const getTimeDifference = (actualTime, scheduledTime) => {
  let difference = toMinutes(actualTime) - toMinutes(scheduledTime);

  if (difference > 720) difference -= 1440;
  if (difference < -720) difference += 1440;

  return difference;
};

// Identifikasi jadwal berdasarkan log masuk
export const identifySchedule = (attendance) => {
  const waktuMasuk = getTime(attendance.waktuAbsensi);

  if (isOfficeDepartment(attendance.departemen)) {
    const actual = toMinutes(waktuMasuk);
    const batasAwal = toMinutes("07:00");
    const batasAkhir = toMinutes("09:00");

    if (actual < batasAwal || actual > batasAkhir) {
      return {
        shift: null,
        jadwal: null,
        menitTerlambat: 0,
        perluPemeriksaan: true,
      };
    }

    return {
      shift: "kantor",
      jadwal: getOfficeSchedule(attendance),
      ...calculateLateness(waktuMasuk, attendanceConfig.office.start),
      perluPemeriksaan: false,
    };
  }

  const shift = identifyShift(waktuMasuk, attendance.departemen);

  if (!shift) {
    return {
      shift: null,
      jadwal: null,
      menitTerlambat: 0,
      perluPemeriksaan: true,
    };
  }

  return {
    shift: shift.nama,
    jadwal: shift,
    ...calculateLateness(waktuMasuk, shift.start),
    perluPemeriksaan: false,
  };
};

// Mengenali jenis absensi
const getAttendanceType = (status) => {
  const value = String(status ?? "").toLowerCase();

  if (value.includes("masuk")) return "masuk";
  if (value.includes("pulang")) return "pulang";

  return null;
};

// Mengidentifikasi jadwal berdasarkan log pulang

const identifyPulangSchedule = (attendance) => {
  const waktuPulang = getTime(attendance.waktuAbsensi);
  const actual = toMinutes(waktuPulang);
  const maxOvertimeMinutes = attendanceConfig.pairing.maxOvertimeHours * 60;

  // Pilih sumber jadwal berdasarkan departemen
  const schedules = isPoliklinik(attendance.departemen)
    ? attendanceConfig.poliklinik
    : attendanceConfig.shifts;

  // Departemen kantor
  if (isOfficeDepartment(attendance.departemen)) {
    const officeSchedule = getOfficeSchedule(attendance);

    if (actual < toMinutes(officeSchedule.end) - 240) {
      return {
        shift: "kantor",
        status: "Cek catatan masuk",
        menitPulangCepat: 0,
        keterangan: "Cek catatan masuk",
      };
    }
    const difference = getTimeDifference(waktuPulang, officeSchedule.end);

    if (difference > maxOvertimeMinutes) {
      return {
        shift: "kantor",
        status: "Perlu Pemeriksaan",
        menitPulangCepat: 0,
      };
    }

    return {
      shift: "kantor",
      status:
        difference < 0
          ? `Pulang lebih cepat ${Math.abs(difference)} menit`
          : "Normal",
      menitPulangCepat: Math.max(0, -difference),
    };
  }

  // Departemen shift dan poliklinik
  const candidates = Object.entries(schedules).map(([shiftName, shift]) => {
    const difference = getTimeDifference(waktuPulang, shift.end);

    return {
      shift: shiftName,
      jadwal: shift,
      difference,
      distance: Math.abs(difference),
    };
  });

  candidates.sort((a, b) => a.distance - b.distance);

  const selected = candidates[0];
  const second = candidates[1];

  if (
    !selected ||
    (second && selected.distance === second.distance) ||
    selected.difference > maxOvertimeMinutes
  ) {
    return {
      shift: null,
      status: "Perlu Pemeriksaan",
      menitPulangCepat: 0,
    };
  }

  return {
    shift: selected.shift,
    status:
      selected.difference < 0
        ? `Pulang lebih cepat ${Math.abs(selected.difference)} menit`
        : "Normal",
    menitPulangCepat: Math.max(0, -selected.difference),
  };
};

// Mengelompokkan berdasarkan ID karyawan
export const groupByEmployee = (logs) => {
  const employees = new Map();

  for (const log of logs) {
    const employeeId = String(log.mesinId);

    if (!employees.has(employeeId)) {
      employees.set(employeeId, []);
    }

    employees.get(employeeId).push(log);
  }

  return employees;
};

// Mengambil tanggal dalam format YYYY-MM-DD
const getDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

// Menambahkan jumlah hari pada tanggal
const addDays = (date, days) => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

// Membuat status masuk
const getMasukStatus = (schedule) => {
  if (schedule.perluPemeriksaan) {
    return "Perlu Pemeriksaan";
  }

  return schedule.menitTerlambat > 0
    ? `Terlambat masuk ${schedule.menitTerlambat} menit`
    : "Normal";
};

// Membuat satu sesi absensi

const createSession = ({
  masuk,
  pulang,
  schedule,
  pulangSchedule,
  keterangan,
}) => {
  const waktuMasuk = masuk ? parseAttendanceDate(masuk.waktuAbsensi) : null;

  const waktuPulang = pulang ? parseAttendanceDate(pulang.waktuAbsensi) : null;

  const shift = schedule?.shift || pulangSchedule?.shift || null;

  let tanggalDinas = waktuMasuk;

  if (!waktuMasuk && waktuPulang) {
    tanggalDinas = shift === "malam" ? addDays(waktuPulang, -1) : waktuPulang;
  }

  return {
    employeeId: String((masuk || pulang).mesinId),

    tanggalDinas,

    shift,

    masuk,
    pulang,

    status: masuk ? getMasukStatus(schedule) : "-",

    statusPulang: pulang ? pulangSchedule.status : "-",

    keterangan,

    menitTerlambat: schedule?.menitTerlambat || 0,

    menitPulangCepat: pulangSchedule?.menitPulangCepat || 0,

    durasiKerja: 0,

    barisExcel: [masuk?.excelRowNumber, pulang?.excelRowNumber].filter(
      Number.isInteger,
    ),
  };
};

// Mencocokkan absensi masuk dan pulang
export const buildWorkSessions = (logs) => {
  const employees = groupByEmployee(logs);
  const sessions = [];

  for (const [employeeId, employeeLogs] of employees) {
    const sortedLogs = [...employeeLogs].sort(
      (a, b) =>
        parseAttendanceDate(a.waktuAbsensi) -
        parseAttendanceDate(b.waktuAbsensi),
    );

    const masukLogs = [];
    const pulangLogs = [];

    for (const log of sortedLogs) {
      const type = getAttendanceType(log.status);

      if (type === "masuk") {
        masukLogs.push({
          log,
          schedule: identifySchedule(log),
          matched: false,
        });
      }

      if (type === "pulang") {
        pulangLogs.push(log);
      }
    }

    // Mencocokkan setiap absensi pulang dengan absensi masuk
    for (const pulang of pulangLogs) {
      const waktuPulang = parseAttendanceDate(pulang.waktuAbsensi);

      const candidates = masukLogs
        .filter((item) => {
          if (item.matched || item.schedule.perluPemeriksaan) {
            return false;
          }

          if (String(item.log.mesinId) !== employeeId) {
            return false;
          }

          const waktuMasuk = parseAttendanceDate(item.log.waktuAbsensi);

          const shift = item.schedule.shift;

          // Shift malam: pulang pada tanggal berikutnya
          if (shift === "malam") {
            const tanggalPulangSeharusnya = addDays(waktuMasuk, 1);

            return (
              getDateKey(tanggalPulangSeharusnya) === getDateKey(waktuPulang)
            );
          }

          // Shift lain: pulang pada tanggal yang sama
          return getDateKey(waktuMasuk) === getDateKey(waktuPulang);
        })
        .map((item) => {
          const shift = item.schedule.jadwal;

          const difference = getTimeDifference(
            getTime(pulang.waktuAbsensi),
            shift.end,
          );

          return {
            item,
            difference,
            distance: Math.abs(difference),
          };
        })
        // .filter(
        //   (candidate) =>
        //     Math.abs(candidate.difference) <=
        //     attendanceConfig.pairing.maxOvertimeHours * 60,
        // )
        .sort((a, b) => a.distance - b.distance);

      const selected = candidates[0];

      if (selected) {
        const item = selected.item;
        item.matched = true;

        const maxDifference = attendanceConfig.pairing.maxOvertimeHours * 60;

        const perluPemeriksaan = Math.abs(selected.difference) > maxDifference;

        const pulangSchedule = {
          shift: item.schedule.shift,
          status: perluPemeriksaan
            ? "Cek catatan pulang"
            : selected.difference < 0
              ? `Pulang lebih cepat ${Math.abs(selected.difference)} menit`
              : "Normal",
          menitPulangCepat: Math.max(0, -selected.difference),
        };

        sessions.push(
          createSession({
            masuk: item.log,
            pulang,
            schedule: item.schedule,
            pulangSchedule,
            keterangan: perluPemeriksaan ? "Cek catatan pulang" : "Lengkap",
          }),
        );
      } else {
        // Pulang tidak memiliki pasangan masuk
        const pulangSchedule = identifyPulangSchedule(pulang);

        const keterangan =
          pulangSchedule.keterangan === "Cek catatan masuk"
            ? "Cek catatan masuk"
            : "Pulang tanpa masuk";

        sessions.push(
          createSession({
            masuk: null,
            pulang,
            schedule: null,
            pulangSchedule,
            keterangan,
          }),
        );
      }
    }

    // Menampilkan absensi masuk yang tidak memiliki pasangan pulang
    for (const item of masukLogs) {
      if (item.matched) continue;

      sessions.push(
        createSession({
          masuk: item.log,
          pulang: null,
          schedule: item.schedule,
          pulangSchedule: null,
          keterangan: "Masuk tanpa pulang",
        }),
      );
    }
  }

  return sessions.sort((a, b) => {
    const waktuA = a.masuk
      ? parseAttendanceDate(a.masuk.waktuAbsensi)
      : parseAttendanceDate(a.pulang.waktuAbsensi);

    const waktuB = b.masuk
      ? parseAttendanceDate(b.masuk.waktuAbsensi)
      : parseAttendanceDate(b.pulang.waktuAbsensi);

    return waktuA - waktuB;
  });
};

// Menganalisis seluruh data absensi
export const analyzeAttendance = (logs) => {
  return buildWorkSessions(logs);
};
