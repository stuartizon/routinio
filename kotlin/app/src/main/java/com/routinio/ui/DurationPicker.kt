package com.routinio.ui

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ScrollField
import androidx.compose.material3.ScrollFieldDefaults
import androidx.compose.material3.ScrollFieldState
import androidx.compose.material3.Text
import androidx.compose.material3.rememberScrollFieldState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.snapshotFlow
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.platform.LocalResources
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.unit.dp
import com.routinio.R
import kotlinx.coroutines.flow.drop
import kotlinx.coroutines.flow.filter
import kotlinx.coroutines.launch

private const val SECONDS_STEP = 5
private const val SHORTEST_SECONDS = SECONDS_STEP

/**
 * Wheels for picking a duration from 5 seconds up to 9 hours, 59 minutes and 55 seconds, in steps of
 * 5 seconds. [onDurationChange] is called whenever a wheel reaches another value, with
 * a light vibration. If every wheel is left at zero, the seconds move on to 5.
 *
 * [initialSeconds] only sets where the wheels start. After that they keep their own positions.
 */
@Composable
fun DurationPicker(initialSeconds: Int, onDurationChange: (Int) -> Unit, modifier: Modifier = Modifier) {
    val hours = rememberScrollFieldState(itemCount = 10, index = initialSeconds / 3600)
    val minutes = rememberScrollFieldState(itemCount = 60, index = initialSeconds % 3600 / 60)
    val seconds = rememberScrollFieldState(itemCount = 60 / SECONDS_STEP, index = initialSeconds % 60 / SECONDS_STEP)
    val wheels = listOf(hours, minutes, seconds)

    val currentOnDurationChange by rememberUpdatedState(onDurationChange)
    val haptics = LocalHapticFeedback.current

    LaunchedEffect(hours, minutes, seconds) {
        snapshotFlow {
            hours.selectedOption * 3600 + minutes.selectedOption * 60 + seconds.selectedOption * SECONDS_STEP
        }.drop(1).collect { total ->
            // SegmentTick is meant for this, but felt too weak on a real phone. This is one step stronger.
            haptics.performHapticFeedback(HapticFeedbackType.VirtualKey)
            currentOnDurationChange(total.coerceAtLeast(SHORTEST_SECONDS))
        }
    }

    LaunchedEffect(hours, minutes, seconds) {
        snapshotFlow { wheels.all { it.selectedOption == 0 && !it.isScrollInProgress } }
            .filter { isLeftAtZero -> isLeftAtZero }
            // Launched separately, so that touching the wheel while it moves only stops that one move.
            .collect { launch { seconds.animateScrollToOption(SHORTEST_SECONDS / SECONDS_STEP) } }
    }

    val resources = LocalResources.current
    Row(modifier = modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        Wheel(hours, stringResource(R.string.hours)) { resources.getString(R.string.duration_hours, it) }
        Wheel(minutes, stringResource(R.string.minutes)) { resources.getString(R.string.duration_minutes, it) }
        Wheel(seconds, stringResource(R.string.seconds), step = SECONDS_STEP) {
            resources.getString(R.string.duration_seconds, it)
        }
    }
}

/** One part of the duration, under its [label]. [describe] is how a screen reader reads out a value. */
@Composable
private fun RowScope.Wheel(state: ScrollFieldState, label: String, step: Int = 1, describe: (Int) -> String) {
    Column(
        modifier = Modifier.weight(1f),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        Text(
            text = label,
            // The wheel's own description already says this.
            modifier = Modifier.clearAndSetSemantics {},
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            maxLines = 1,
            style = MaterialTheme.typography.labelLarge,
        )
        ScrollField(
            state = state,
            contentDescription = stringResource(R.string.wheel_description, label, (state.itemCount - 1) * step),
            modifier = Modifier.fillMaxWidth().height(ScrollFieldDefaults.ScrollFieldHeight),
            colors = ScrollFieldDefaults.colors(containerColor = MaterialTheme.colorScheme.background),
            fieldAccessibilityDescription = { describe(it * step) },
        ) { index, selected, _ ->
            WheelValue(index * step, selected)
        }
    }
}

/** Smaller than Material's own wheel text, so that three wheels fit side by side in large font sizes too. */
@Composable
private fun WheelValue(value: Int, selected: Boolean) {
    Text(
        text = "%02d".format(value),
        color = if (selected) MaterialTheme.colorScheme.onSurface else MaterialTheme.colorScheme.outline,
        maxLines = 1,
        softWrap = false,
        style = MaterialTheme.typography.headlineMedium,
    )
}
