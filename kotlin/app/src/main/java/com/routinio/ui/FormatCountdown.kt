package com.routinio.ui

/** Shows a number of seconds as a clock would, such as "0:05", "12:30" or "1:30:00". */
fun formatCountdown(totalSeconds: Int): String {
    val hours = totalSeconds / 3600
    val minutes = totalSeconds % 3600 / 60
    val seconds = (totalSeconds % 60).toString().padStart(2, '0')
    return if (hours > 0) "$hours:${minutes.toString().padStart(2, '0')}:$seconds" else "$minutes:$seconds"
}
