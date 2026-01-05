import { format, isToday, isThisWeek, parseISO } from 'date-fns';

export function formatCreatedAt(dateString) {
    const date = parseISO(dateString);

    if (isToday(date)) {
        return format(date, 'HH:mm'); // Show time without seconds if the date is today
    }

    if (isThisWeek(date)) {
        return format(date, 'EEEE, MMM d'); // Show week day and date if the date is in the same week
    }

    return format(date, 'EEE, MMM d'); // Show date and week day for other dates
}
