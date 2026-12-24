package com.routinio.ui

import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalResources
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.pluralStringResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import com.routinio.R
import com.routinio.data.Routine
import com.routinio.data.Task

/**
 * What's in one routine, opened by tapping it on the home screen. What's shown is read-only, so
 * nothing can be changed by accident. [routine] is `null` while it loads.
 */
@Composable
fun RoutineScreen(routine: Routine?, onAddTask: () -> Unit, onBack: () -> Unit) {
    Scaffold(
        containerColor = MaterialTheme.colorScheme.background,
        topBar = { ScreenTopBar(title = routine?.displayName().orEmpty(), onBack = onBack) },
        floatingActionButton = {
            if (routine != null) AddButton(stringResource(R.string.add_task), onAddTask)
        },
    ) { innerPadding ->
        if (routine != null) {
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .verticalScroll(rememberScrollState())
                    .padding(innerPadding)
                    .padding(start = 16.dp, top = 16.dp, end = 16.dp, bottom = AddButtonClearance),
                verticalArrangement = Arrangement.spacedBy(16.dp),
            ) {
                if (routine.tasks.isEmpty()) {
                    EmptyTasks()
                } else {
                    TaskSummary(routine.tasks)
                    TaskList(routine.tasks)
                }
            }
        }
    }
}

@Composable
private fun EmptyTasks() {
    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
        Text(stringResource(R.string.routine_empty_title), style = MaterialTheme.typography.titleMedium)
        Text(
            text = stringResource(R.string.routine_empty_hint),
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            style = MaterialTheme.typography.bodyMedium,
        )
    }
}

/** How many tasks there are and how long they take together, such as "2 tasks · 25 min". */
@Composable
private fun TaskSummary(tasks: List<Task>) {
    val count = pluralStringResource(R.plurals.task_count, tasks.size, tasks.size)
    val duration = LocalResources.current.formatDuration(tasks.sumOf { it.durationSeconds })
    Text(
        text = stringResource(R.string.task_summary, count, duration),
        color = MaterialTheme.colorScheme.onSurfaceVariant,
        style = MaterialTheme.typography.bodyLarge,
    )
}

@Composable
private fun TaskList(tasks: List<Task>) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
    ) {
        tasks.forEachIndexed { index, task ->
            if (index > 0) HorizontalDivider(Modifier.padding(horizontal = 16.dp))
            TaskRow(task)
        }
    }
}

@Composable
private fun TaskRow(task: Task) {
    Row(
        // Merged so that a screen reader reads the name and duration together.
        modifier = Modifier
            .fillMaxWidth()
            .semantics(mergeDescendants = true) {}
            .padding(16.dp),
        horizontalArrangement = Arrangement.spacedBy(16.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        // Keeps its space without a picture, so that the names stay lined up.
        Box(Modifier.size(24.dp)) {
            taskIcon(task.icon)?.let { Image(painterResource(it), contentDescription = null) }
        }
        Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(
                text = task.name.ifBlank { stringResource(R.string.untitled_task) },
                style = MaterialTheme.typography.titleMedium,
            )
            Text(
                text = LocalResources.current.formatDuration(task.durationSeconds),
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                style = MaterialTheme.typography.bodySmall,
            )
        }
    }
}
