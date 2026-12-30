export const attendanceConfig = {
  // Toleransi keterlambatan
  toleranceMinutes: 5,

  // Jam kerja karyawan kantor
  office: {
    start: "08:00",
    end: "16:00",
    saturdayEnd: "12:00",
  },

  // Jam kerja karyawan shift
  shifts: {
    pagi: {
      start: "06:00",
      end: "14:00",
      identificationStart: "05:00",
      identificationEnd: "07:00",
    },

    siang: {
      start: "13:30",
      end: "21:30",
      identificationStart: "12:30",
      identificationEnd: "14:30",
    },

    malam: {
      start: "21:00",
      end: "08:00",
      identificationStart: "20:00",
      identificationEnd: "22:00",
      nextDay: true,
    },
  },

  poliklinik: {
    pagi: {
      start: "08:30",
      end: "16:30",
      identificationStart: "07:00",
      identificationEnd: "09:30",
    },
    middle: {
      start: "10:00",
      end: "19:00",
      identificationStart: "09:30",
      identificationEnd: "11:30",
    },

    siang: {
      start: "13:00",
      end: "21:00",
      identificationStart: "11:30",
      identificationEnd: "14:30",
    },
  },

  // Jam kerja karyawan kebersihan
  kebersihan: {
    pagi: {
      start: "06:00",
      end: "14:00",
      identificationStart: "05:00",
      identificationEnd: "07:00",
    },

    siang: {
      start: "13:30",
      end: "21:30",
      identificationStart: "12:30",
      identificationEnd: "14:30",
    },

    malam: {
      start: "21:00",
      end: "08:00",
      identificationStart: "20:00",
      identificationEnd: "22:00",
      nextDay: true,
    },
  },

  pairing: {
    maxOvertimeHours: 3,
  },

  // Nama departemen yang termasuk karyawan kantor
  officeDepartments: [
    "IT",
    "OFFICE",
    "KANTOR",
    "KEUANGAN",
    "KEAMANAN",
    "KESLING",
    "SDM",
    "CASEMIX",
  ],
};
