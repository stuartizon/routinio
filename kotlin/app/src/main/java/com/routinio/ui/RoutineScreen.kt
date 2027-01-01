package com.routinio.ui

import androidx.annotation.StringRes
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalResources
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.routinio.R
import com.routinio.data.Routine
import com.routinio.data.Task
import kotlinx.coroutines.launch

/**
 * What's in one routine, opened by tapping it on the home screen. It's read-only until the pencil
 * is tapped, so nothing can be changed by accident. The home screen's add button opens it too, in
 * edit mode with a routine that [isNew].
 *
 * [routine] is the saved one, or `null` while it loads or if it has never been saved. [draft] is the
 * unsaved copy being changed in edit mode, or `null` outside it. [onSave] stays on the routine, while
 * [onSaveAndLeave] is for saving on the way out. [onStart] is only called if there are tasks to run.
 */
@Composable
fun RoutineScreen(
    routine: Routine?,
    draft: Routine?,
    isNew: Boolean,
    onEdit: (Routine) -> Unit,
    onRename: (String) -> Unit,
    onSave: (Routine) -> Unit,
    onSaveAndLeave: (Routine) -> Unit,
    onAddTask: () -> Unit,
    onStart: () -> Unit,
    onBack: () -> Unit,
) {
    val shown = draft ?: routine
    val snackbarHostState = remember { SnackbarHostState() }
    AskBeforeLeaving(
        // Always true for a new routine, even an untouched one, because there's no saved one to go back to.
        hasUnsavedChanges = draft != null && draft != routine,
        onLeave = onBack,
        onSaveAndLeave = { draft?.let(onSaveAndLeave) },
    ) { leave ->
        Scaffold(
            // Keeps the floating button above the keyboard.
            modifier = Modifier.imePadding(),
            containerColor = MaterialTheme.colorScheme.background,
            topBar = {
                ScreenTopBar(
                    onBack = leave,
                    actions = {
                        if (draft != null) {
                            IconButton(onClick = { onSave(draft) }) {
                                Icon(painterResource(R.drawable.ic_check), stringResource(R.string.save_routine))
                            }
                        } else if (routine != null) {
                            IconButton(onClick = { onEdit(routine) }) {
                                Icon(painterResource(R.drawable.ic_edit), stringResource(R.string.edit_routine))
                            }
                        }
                    },
                )
            },
            floatingActionButton = {
                if (draft != null) {
                    FloatingButton(R.drawable.ic_add, stringResource(R.string.add_task), onAddTask)
                } else if (routine != null) {
                    StartButton(routine, snackbarHostState, onStart)
                }
            },
            snackbarHost = { SnackbarHost(snackbarHostState) },
        ) { innerPadding ->
            if (shown != null) {
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .verticalScroll(rememberScrollState())
                        .padding(innerPadding)
                        .padding(start = 16.dp, top = 12.dp, end = 16.dp, bottom = FloatingButtonClearance),
                    verticalArrangement = Arrangement.spacedBy(16.dp),
                ) {
                    Column(
                        modifier = Modifier.padding(start = 8.dp, end = 8.dp, bottom = 8.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        ScreenHeading(
                            when {
                                isNew -> stringResource(R.string.new_routine)
                                draft != null -> stringResource(R.string.edit_routine)
                                else -> shown.displayName()
                            },
                        )
                        if (draft == null && shown.tasks.isNotEmpty()) RoutineSummary(shown.tasks)
                    }
                    if (draft != null) {
                        NameField(
                            name = draft.name,
                            onNameChange = onRename,
                            placeholder = stringResource(R.string.routine_name_placeholder),
                        )
                    }
                    if (shown.tasks.isEmpty()) {
                        EmptyTasks(
                            hint = if (draft != null) R.string.routine_empty_edit_hint else R.string.routine_empty_hint,
                        )
                    } else {
                        if (draft != null) RoutineSummary(shown.tasks, Modifier.padding(horizontal = 8.dp))
                        TaskList(shown.tasks)
                    }
                }
            }
        }
    }
}

/** Starts running [routine]. Without tasks it looks disabled, and says what's missing when tapped. */
@Composable
private fun StartButton(routine: Routine, snackbarHostState: SnackbarHostState, onStart: () -> Unit) {
    val scope = rememberCoroutineScope()
    val hasTasks = routine.tasks.isNotEmpty()
    val noTasksMessage = stringResource(R.string.start_routine_without_tasks)

    FloatingButton(
        icon = R.drawable.ic_play,
        label = stringResource(R.string.start),
        onClick = {
            if (hasTasks) {
                onStart()
            } else if (snackbarHostState.currentSnackbarData == null) {
                scope.launch { snackbarHostState.showSnackbar(noTasksMessage) }
            }
        },
        description = stringResource(R.string.start_routine, routine.displayName()),
        looksEnabled = hasTasks,
    )
}

@Composable
private fun RoutineSummary(tasks: List<Task>, modifier: Modifier = Modifier) {
    Text(
        text = taskSummary(tasks),
        modifier = modifier,
        color = MaterialTheme.colorScheme.onSurfaceVariant,
        style = MaterialTheme.typography.bodyLarge,
    )
}

@Composable
private fun EmptyTasks(@StringRes hint: Int) {
    Column(Modifier.padding(horizontal = 8.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
        Text(stringResource(R.string.routine_empty_title), style = MaterialTheme.typography.titleLarge)
        Text(
            text = stringResource(hint),
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            style = MaterialTheme.typography.bodyLarge,
        )
    }
}

/** The tasks as one rounded group, with a small gap between the rows. */
@Composable
private fun TaskList(tasks: List<Task>) {
    Column(
        modifier = Modifier.clip(MaterialTheme.shapes.extraLarge),
        verticalArrangement = Arrangement.spacedBy(4.dp),
    ) {
        tasks.forEach { TaskRow(it) }
    }
}

@Composable
private fun TaskRow(task: Task) {
    Row(
        // Merged so that a screen reader reads the name and duration together.
        modifier = Modifier
            .fillMaxWidth()
            .semantics(mergeDescendants = true) {}
            .background(MaterialTheme.colorScheme.surface, MaterialTheme.shapes.small)
            .padding(start = 16.dp, top = 16.dp, end = 20.dp, bottom = 16.dp),
        horizontalArrangement = Arrangement.spacedBy(16.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        // Keeps its space without a picture, so that the names stay lined up.
        Box(Modifier.size(44.dp)) {
            taskIcon(task.icon)?.let {
                Image(painterResource(it), contentDescription = null, modifier = Modifier.fillMaxSize())
            }
        }
        // The duration moves below a name that leaves no room for it.
        FlowRow(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            itemVerticalAlignment = Alignment.CenterVertically,
        ) {
            Text(
                text = task.displayName(),
                modifier = Modifier.padding(end = 12.dp),
                style = MaterialTheme.typography.titleMedium.copy(fontSize = 18.sp),
            )
            Text(
                text = LocalResources.current.formatDuration(task.durationSeconds),
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                style = MaterialTheme.typography.bodyMedium,
            )
        }
    }
}
