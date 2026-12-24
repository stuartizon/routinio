package com.routinio.ui

import android.content.res.Resources
import com.routinio.R

/** Shows a number of seconds as, for example, "1 hr 30 min", leaving out the parts that are zero. */
fun Resources.formatDuration(totalSeconds: Int): String {
    val hours = totalSeconds / 3600
    val minutes = totalSeconds % 3600 / 60
    val seconds = totalSeconds % 60
    return buildList {
        if (hours > 0) add(getString(R.string.duration_hours, hours))
        if (minutes > 0) add(getString(R.string.duration_minutes, minutes))
        if (seconds > 0 || totalSeconds == 0) add(getString(R.string.duration_seconds, seconds))
    }.joinToString(" ")
}
