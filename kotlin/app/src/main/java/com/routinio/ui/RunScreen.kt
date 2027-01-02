package com.routinio.ui

import android.os.SystemClock
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.TextAutoSize
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.FilledIconButton
import androidx.compose.material3.FilledTonalIconButton
import androidx.compose.material3.Icon
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalResources
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.routinio.R
import com.routinio.data.Routine
import com.routinio.data.Task
import kotlinx.coroutines.delay

/**
 * Runs [routine] one task at a time, opened from the start button on its screen. Each task counts
 * down and then up as overtime, and only its complete button moves on to the next. Time spent paused
 * doesn't count. Completing the last one calls [onFinish]. [routine] must have at least one task.
 */
@Composable
fun RunScreen(routine: Routine, onFinish: () -> Unit, onBack: () -> Unit) {
    var taskIndex by rememberSaveable { mutableIntStateOf(0) }
    var startedAt by rememberSaveable { mutableLongStateOf(SystemClock.elapsedRealtime()) }
    var pausedAt by rememberSaveable { mutableStateOf<Long?>(null) }
    val task = routine.tasks[taskIndex]

    Scaffold(
        containerColor = MaterialTheme.colorScheme.background,
        topBar = { ScreenTopBar(title = routine.displayName(), onBack = onBack) },
        // Outside the scrolling part, so it's always in reach and stays put between tasks.
        bottomBar = {
            RunControls(
                isPaused = pausedAt != null,
                onPause = { pausedAt = SystemClock.elapsedRealtime() },
                onResume = {
                    // Moves the start on by the length of the pause, as if it never happened.
                    pausedAt?.let { startedAt += SystemClock.elapsedRealtime() - it }
                    pausedAt = null
                },
                onComplete = {
                    if (taskIndex == routine.tasks.lastIndex) {
                        onFinish()
                    } else {
                        taskIndex++
                        startedAt = SystemClock.elapsedRealtime()
                        pausedAt = null
                    }
                },
            )
        },
    ) { innerPadding ->
        Column(Modifier.fillMaxSize().padding(innerPadding).padding(horizontal = ScreenMargin)) {
            if (routine.tasks.size > 1) RunProgress(taskIndex, routine.tasks.size)
            CurrentTask(
                task = task,
                secondsLeft = task.durationSeconds - secondsSince(startedAt, pausedAt),
                isPaused = pausedAt != null,
            )
        }
    }
}

/**
 * Whole seconds from [startedAt] to [pausedAt], or to now and kept up to date while that is null.
 * Reads the clock each time, so that it can't drift.
 */
@Composable
private fun secondsSince(startedAt: Long, pausedAt: Long?): Int {
    var millis by remember(startedAt, pausedAt) {
        mutableLongStateOf((pausedAt ?: SystemClock.elapsedRealtime()) - startedAt)
    }
    LaunchedEffect(startedAt, pausedAt) {
        while (pausedAt == null) {
            millis = SystemClock.elapsedRealtime() - startedAt
            delay(1000 - millis % 1000)
        }
    }
    return (millis / 1000).toInt()
}

@Composable
private fun RunProgress(taskIndex: Int, taskCount: Int) {
    val description = stringResource(R.string.run_progress, taskIndex + 1, taskCount)
    LinearProgressIndicator(
        progress = { taskIndex.toFloat() / taskCount },
        modifier = Modifier
            .fillMaxWidth()
            .padding(top = 8.dp)
            .semantics { contentDescription = description },
    )
}

@Composable
private fun CurrentTask(task: Task, secondsLeft: Int, isPaused: Boolean) {
    Column(
        // Scrolls so that a long name stays readable at the largest font sizes.
        modifier = Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(vertical = 16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp, Alignment.CenterVertically),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        taskIcon(task.icon)?.let {
            Image(painterResource(it.picture), contentDescription = null, modifier = Modifier.size(80.dp))
        }
        Text(
            text = task.displayName(),
            // Read out when the next task starts.
            modifier = Modifier.semantics { liveRegion = LiveRegionMode.Polite },
            textAlign = TextAlign.Center,
            style = MaterialTheme.typography.headlineSmall,
        )
        TimeLeft(secondsLeft)
        Text(
            // Always takes up a line, so that the rest doesn't move when it appears.
            text = if (isPaused) stringResource(R.string.paused) else "",
            modifier = Modifier.semantics { liveRegion = LiveRegionMode.Polite },
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            style = MaterialTheme.typography.titleMedium,
        )
    }
}

/** The time left, or how far over it is, once [secondsLeft] is below zero. */
@Composable
private fun TimeLeft(secondsLeft: Int) {
    val isOvertime = secondsLeft < 0
    val seconds = if (isOvertime) -secondsLeft else secondsLeft
    val description = stringResource(
        if (isOvertime) R.string.time_over else R.string.time_left,
        LocalResources.current.formatDuration(seconds),
    )
    val style = MaterialTheme.typography.displayLarge
    Text(
        text = if (isOvertime) "+${formatCountdown(seconds)}" else formatCountdown(seconds),
        modifier = Modifier.semantics { contentDescription = description },
        color = if (isOvertime) MaterialTheme.colorScheme.error else MaterialTheme.colorScheme.onBackground,
        // Shrinks to fit when hours and a large font size would make it too wide.
        autoSize = TextAutoSize.StepBased(maxFontSize = style.fontSize),
        maxLines = 1,
        // Digits of equal width, so that the time doesn't wobble as it counts.
        style = style.copy(fontFeatureSettings = "tnum"),
    )
}

@Composable
private fun RunControls(isPaused: Boolean, onPause: () -> Unit, onResume: () -> Unit, onComplete: () -> Unit) {
    Row(
        modifier = Modifier.fillMaxWidth().navigationBarsPadding().padding(24.dp),
        horizontalArrangement = Arrangement.spacedBy(24.dp, Alignment.CenterHorizontally),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        FilledTonalIconButton(
            onClick = if (isPaused) onResume else onPause,
            modifier = Modifier.size(SideButtonSize),
        ) {
            Icon(
                painter = painterResource(if (isPaused) R.drawable.ic_play else R.drawable.ic_pause),
                contentDescription = stringResource(if (isPaused) R.string.resume else R.string.pause),
            )
        }
        FilledIconButton(onClick = onComplete, modifier = Modifier.size(80.dp)) {
            Icon(
                painter = painterResource(R.drawable.ic_check),
                contentDescription = stringResource(R.string.complete_task),
                modifier = Modifier.size(40.dp),
            )
        }
        // Balances the pause button, to keep the complete button in the middle.
        Spacer(Modifier.size(SideButtonSize))
    }
}

private val SideButtonSize = 56.dp
