export const methods = [
  {
    id: 'pomodoro',
    name: 'Pomodoro Cơ Bản',
    description: '25 phút làm, 5 phút nghỉ',
    workMinutes: 25,
    breakMinutes: 5,
    longBreakMinutes: 15,
    rounds: 4,
    type: 'timer'
  },
  {
    id: '52-17',
    name: 'Quy tắc 52/17',
    description: 'Nghiên cứu năng suất',
    workMinutes: 52,
    breakMinutes: 17,
    longBreakMinutes: 30,
    rounds: 4,
    type: 'timer'
  },
  {
    id: 'deep-work',
    name: 'Deep Work (Flow)',
    description: 'Đếm thời gian không giới hạn',
    workMinutes: 0,
    breakMinutes: 0,
    rounds: 1,
    type: 'stopwatch' // Đếm lên thay vì đếm ngược
  }
];
