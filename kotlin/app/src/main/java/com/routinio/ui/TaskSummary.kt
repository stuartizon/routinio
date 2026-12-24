package com.routinio.ui

import androidx.compose.runtime.Composable
import androidx.compose.ui.platform.LocalResources
import androidx.compose.ui.res.pluralStringResource
import androidx.compose.ui.res.stringResource
import com.routinio.R
import com.routinio.data.Task

/** How many tasks there are and how long they take together, such as "2 tasks · 25 min". */
@Composable
fun taskSummary(tasks: List<Task>): String {
    val count = pluralStringResource(R.plurals.task_count, tasks.size, tasks.size)
    val duration = LocalResources.current.formatDuration(tasks.sumOf { it.durationSeconds })
    return stringResource(R.string.task_summary, count, duration)
}
