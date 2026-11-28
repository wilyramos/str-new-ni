'use client'

import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import { Calendar } from 'lucide-react'

type CustomDatePickerProps = {
    selected: Date | null
    onChange: (date: Date | null) => void
    placeholder?: string
    startDate?: Date | null
    endDate?: Date | null
    selectsStart?: boolean
    selectsEnd?: boolean
}

export default function CustomDatePicker({
    selected,
    onChange,
    placeholder,
    startDate,
    endDate,
    selectsStart,
    selectsEnd
}: CustomDatePickerProps) {
    const dateInputClass =
        'px-3 py-2 w-36 border border-border-primary rounded-lg text-sm focus:ring-2 focus:ring-status-info focus:border-status-info bg-brand-secondary-light placeholder:text-text-tertiary'

    const calendarClass =
        '!bg-surface-primary !border !border-border-primary !rounded-lg !shadow-md p-3 font-sans text-sm'

    const customDayClass = (selectedDate: Date | null) => (date: Date) =>
        `w-8 h-8 flex items-center justify-center rounded-md cursor-pointer transition-colors
   ${selectedDate && date.getTime() === selectedDate.getTime()
            ? 'bg-status-info text-white'
            : 'hover:bg-status-info-light hover:text-status-info'
        }`

    return (
        <div className="flex items-center bg-surface-primary border border-border-primary rounded-lg shadow-sm px-2">
            <Calendar className="w-4 h-4 text-text-tertiary ml-1" />
            <DatePicker
                selected={selected}
                onChange={onChange}
                selectsStart={selectsStart}
                selectsEnd={selectsEnd}
                startDate={startDate}
                endDate={endDate}
                dateFormat="dd/MM/yyyy"
                placeholderText={placeholder}
                className={`${dateInputClass} border-none bg-transparent`}
                calendarClassName={calendarClass}
                dayClassName={customDayClass(selected)}
            />
        </div>
    )
}
