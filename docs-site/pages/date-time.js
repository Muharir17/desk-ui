export default {
  title: 'Date & Time',
  group: 'Forms',
  order: 60,
  summary: 'Inline monthly calendar and popup date and time pickers using local ISO dates (YYYY-MM-DD) and 24-hour times (HH:mm).',
  symbols: ['Calendar', 'DatePicker', 'TimePicker', 'MONTHS', 'DAYS'],
  examples: [
    {
      file: 'date-picker',
      title: 'DatePicker and TimePicker',
      description: 'DatePicker formats dates for the active locale while emitting local YYYY-MM-DD strings. TimePicker emits 24-hour HH:mm strings with a configurable minuteStep.',
    },
    {
      file: 'calendar',
      title: 'Inline Calendar',
      description: 'Calendar renders a Monday-first monthly view with previous/next month buttons and a Today shortcut.',
    },
  ],
  keyboard: [
    {
      keys: 'ArrowDown',
      action: 'Opens the calendar popup when a DatePicker input is focused.',
    },
    {
      keys: 'Enter',
      action: 'Blurs a focused DatePicker or TimePicker input to parse and commit typed text.',
    },
    {
      keys: 'Escape',
      action: 'Closes an open DatePicker or TimePicker popup.',
    },
  ],
  notes: [
    {
      title: 'Local date and time parsing',
      body: '`Calendar` and `DatePicker` exchange local `YYYY-MM-DD` strings without UTC timezone conversion. Typing into `DatePicker` and blurring accepts `YYYY-MM-DD` or locale-ordered dates (`DD/MM/YYYY` in `en` and `id`); impossible calendar dates such as `31/02/2026` are rejected and revert to the previous value, while clearing the field emits `null`.\n\n`TimePicker` parses `9:05`, `08.30`, and 12-hour strings such as `2:30 PM` into normalized `HH:mm` values on blur. Invalid times revert to the last value, and clearing the input emits `null`.',
    },
    {
      title: 'MONTHS and DAYS exports',
      body: '`MONTHS` (12 month names) and `DAYS` (7 Monday-first short weekday labels) are Indonesian constant arrays exported from `deskui/Form`. `Calendar` itself localizes its month title and weekday headers automatically from `DeskUIProvider` `locale`. For locale-aware labels in custom UI, use `getMonthNames` and `getCalendarWeekdays` from `deskui/Provider`.',
    },
  ],
};
