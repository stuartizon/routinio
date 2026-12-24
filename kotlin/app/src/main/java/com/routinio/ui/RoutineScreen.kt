package com.routinio.ui

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalResources
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.pluralStringResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.routinio.R
import com.routinio.data.Routine
import com.routinio.data.Task

/**
 * What's in one routine, opened by tapping it on the home screen. Read-only, so nothing can be
 * changed by accident. [routine] is `null` while it loads.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun RoutineScreen(routine: Routine?, onBack: () -> Unit) {
    Scaffold(
        containerColor = MaterialTheme.colorScheme.background,
        topBar = {
            TopAppBar(
                title = {
                    if (routine != null) {
                        Text(
                            text = routine.name.ifBlank { stringResource(R.string.untitled_routine) },
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                    }
                },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(painterResource(R.drawable.ic_arrow_back), stringResource(R.string.back))
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = MaterialTheme.colorScheme.background,
                ),
            )
        },
    ) { innerPadding ->
        if (routine != null) {
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .verticalScroll(rememberScrollState())
                    .padding(innerPadding)
                    .padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(16.dp),
            ) {
                if (routine.tasks.isEmpty()) {
                    Text(
                        text = stringResource(R.string.routine_empty_title),
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        style = MaterialTheme.typography.bodyLarge,
                    )
                } else {
                    TaskSummary(routine.tasks)
                    TaskList(routine.tasks)
                }
            }
        }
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
    Column(
        // Merged so that a screen reader reads the name and duration together.
        modifier = Modifier
            .fillMaxWidth()
            .semantics(mergeDescendants = true) {}
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(2.dp),
    ) {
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
