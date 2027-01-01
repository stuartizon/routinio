package com.routinio.ui

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.calculateEndPadding
import androidx.compose.foundation.layout.calculateStartPadding
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.plus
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
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.routinio.R
import com.routinio.data.Routine

/** Home screen: the "My Routines" list. [routines] is `null` while they load. */
@Composable
fun HomeScreen(routines: List<Routine>?, onOpenRoutine: (Routine) -> Unit, onAddRoutine: () -> Unit) {
    Scaffold(
        containerColor = MaterialTheme.colorScheme.background,
        floatingActionButton = {
            FloatingButton(R.drawable.ic_add, stringResource(R.string.new_routine), onAddRoutine)
        },
    ) { innerPadding ->
        // Keeps the list from showing through Android's status bar, as there's no bar of our own.
        Box(Modifier.padding(top = innerPadding.calculateTopPadding())) {
            if (routines?.isEmpty() == true) {
                EmptyRoutines(Modifier.padding(innerPadding.withoutTop()))
            } else {
                RoutineList(routines.orEmpty(), onOpenRoutine, innerPadding.withoutTop())
            }
        }
    }
}

@Composable
private fun PaddingValues.withoutTop(): PaddingValues {
    val direction = LocalLayoutDirection.current
    return PaddingValues(
        start = calculateStartPadding(direction),
        end = calculateEndPadding(direction),
        bottom = calculateBottomPadding(),
    )
}

@Composable
private fun HomeHeading() {
    ScreenHeading(
        text = stringResource(R.string.home_title),
        modifier = Modifier.padding(top = 32.dp, bottom = 8.dp),
    )
}

@Composable
private fun RoutineList(
    routines: List<Routine>,
    onOpenRoutine: (Routine) -> Unit,
    innerPadding: PaddingValues,
) {
    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = innerPadding + PaddingValues(
            start = ScreenMargin,
            end = ScreenMargin,
            bottom = FloatingButtonClearance,
        ),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item { HomeHeading() }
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
        shape = MaterialTheme.shapes.extraLargeIncreased,
        colors = CardDefaults.cardColors(
            containerColor = MaterialTheme.colorScheme.primaryContainer,
            contentColor = MaterialTheme.colorScheme.onPrimaryContainer,
        ),
    ) {
        Column(
            modifier = Modifier.heightIn(min = 148.dp).padding(horizontal = 24.dp, vertical = 22.dp),
            verticalArrangement = Arrangement.spacedBy(6.dp, Alignment.Bottom),
        ) {
            Text(routine.displayName(), style = MaterialTheme.typography.headlineLarge)
            Text(
                text = if (routine.tasks.isEmpty()) stringResource(R.string.no_tasks) else taskSummary(routine.tasks),
                style = MaterialTheme.typography.bodyLarge,
            )
        }
    }
}

@Composable
private fun EmptyRoutines(modifier: Modifier = Modifier) {
    Column(modifier.padding(horizontal = ScreenMargin)) {
        HomeHeading()
        Column(
            // Scrolls so that the text stays reachable at the largest font sizes.
            modifier = Modifier
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(start = 16.dp, top = 16.dp, end = 16.dp, bottom = FloatingButtonClearance),
            verticalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterVertically),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Text(
                text = stringResource(R.string.home_empty_title),
                textAlign = TextAlign.Center,
                style = MaterialTheme.typography.titleLarge,
            )
            Text(
                text = stringResource(R.string.home_empty_hint),
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                textAlign = TextAlign.Center,
                style = MaterialTheme.typography.bodyLarge,
            )
        }
    }
}
