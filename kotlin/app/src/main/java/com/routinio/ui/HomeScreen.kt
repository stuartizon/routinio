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
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.routinio.R
import com.routinio.data.Routine

/** Keeps the last card clear of the add button when scrolled to the end. */
private val AddButtonClearance = 88.dp

/** Home screen: the "My Routines" list. [routines] is `null` while they load. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun HomeScreen(routines: List<Routine>?, onOpenRoutine: (Routine) -> Unit, onAddRoutine: () -> Unit) {
    Scaffold(
        containerColor = MaterialTheme.colorScheme.background,
        topBar = {
            TopAppBar(
                title = { Text(stringResource(R.string.home_title)) },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = MaterialTheme.colorScheme.background,
                ),
            )
        },
        floatingActionButton = {
            FloatingActionButton(onClick = onAddRoutine) {
                Icon(painterResource(R.drawable.ic_add), stringResource(R.string.add_routine))
            }
        },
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
        Text(
            text = routine.name.ifBlank { stringResource(R.string.untitled_routine) },
            modifier = Modifier.padding(16.dp),
            style = MaterialTheme.typography.titleMedium,
        )
    }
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
