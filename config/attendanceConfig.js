export const attendanceConfig = {
  // Toleransi keterlambatan
  toleranceMinutes: 5,

  // Jam kerja karyawan kantor
  office: {
    start: "08:00",
    end: "16:00",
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
      start: "14:00",
      end: "22:00",
      identificationStart: "13:00",
      identificationEnd: "15:00",
    },

    malam: {
      start: "22:00",
      end: "06:00",
      identificationStart: "21:00",
      identificationEnd: "23:00",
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
    "KESLING",
    "SDM",
    "CASEMIX",
  ],
};