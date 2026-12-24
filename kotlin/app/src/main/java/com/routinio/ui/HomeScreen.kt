package com.routinio.ui

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.calculateEndPadding
import androidx.compose.foundation.layout.calculateStartPadding
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.platform.LocalResources
import androidx.compose.ui.res.pluralStringResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.routinio.R
import com.routinio.data.Routine
import com.routinio.data.Task

/** Home screen: the "My Routines" list. [routines] is `null` while they load. */
@Composable
fun HomeScreen(routines: List<Routine>?, onOpenRoutine: (Routine) -> Unit, onAddRoutine: () -> Unit) {
    Scaffold(
        containerColor = MaterialTheme.colorScheme.background,
        topBar = { ScreenTopBar(stringResource(R.string.home_title)) },
        floatingActionButton = { AddButton(stringResource(R.string.add_routine), onAddRoutine) },
    ) { innerPadding ->
        when {
            routines == null -> Unit
            routines.isEmpty() -> EmptyRoutines(Modifier.padding(innerPadding))
            else -> RoutineList(routines, onOpenRoutine, innerPadding)
        }
    }
}

@Composable
private fun RoutineList(
    routines: List<Routine>,
    onOpenRoutine: (Routine) -> Unit,
    innerPadding: PaddingValues,
) {
    val direction = LocalLayoutDirection.current
    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(
            start = innerPadding.calculateStartPadding(direction) + 16.dp,
            top = innerPadding.calculateTopPadding() + 8.dp,
            end = innerPadding.calculateEndPadding(direction) + 16.dp,
            bottom = innerPadding.calculateBottomPadding() + AddButtonClearance,
        ),
        verticalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        items(routines, key = { it.id }) { routine ->
            RoutineCard(routine, onClick = { onOpenRoutine(routine) })
        }
    }
}

@Composable
private fun RoutineCard(routine: Routine, onClick: () -> Unit) {
    Card(
        onClick = onClick,
        modifier = Modifier.fillMaxWidth(),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
    ) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(routine.displayName(), style = MaterialTheme.typography.titleMedium)
            Text(
                text = if (routine.tasks.isEmpty()) stringResource(R.string.no_tasks) else taskSummary(routine.tasks),
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                style = MaterialTheme.typography.bodySmall,
            )
        }
    }
}

@Composable
private fun taskSummary(tasks: List<Task>): String {
    val count = pluralStringResource(R.plurals.task_count, tasks.size, tasks.size)
    val duration = LocalResources.current.formatDuration(tasks.sumOf { it.durationSeconds })
    return stringResource(R.string.task_summary, count, duration)
}

@Composable
private fun EmptyRoutines(modifier: Modifier = Modifier) {
    Column(
        // Scrolls so that the text stays reachable at the largest font sizes.
        modifier = modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(32.dp),
        verticalArrangement = Arrangement.spacedBy(4.dp, Alignment.CenterVertically),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Text(stringResource(R.string.home_empty_title), style = MaterialTheme.typography.titleMedium)
        Text(
            text = stringResource(R.string.home_empty_hint),
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            textAlign = TextAlign.Center,
            style = MaterialTheme.typography.bodyMedium,
        )
    }
}
