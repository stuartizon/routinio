package com.routinio.ui

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.routinio.R
import com.routinio.data.DEFAULT_DURATION_SECONDS
import com.routinio.data.DEFAULT_ICON
import com.routinio.data.Task
import com.routinio.data.newTask
import java.util.UUID

/** Screen for adding a task, opened from a routine's add button in edit mode. Nothing is kept unless it's saved. */
@Composable
fun NewTaskScreen(onSave: (Task) -> Unit, onBack: () -> Unit) {
    // One id for as long as the screen is open, so tapping save twice can't add two tasks.
    val id = rememberSaveable { UUID.randomUUID().toString() }
    var name by rememberSaveable { mutableStateOf("") }
    var icon by rememberSaveable { mutableStateOf(DEFAULT_ICON) }
    var durationSeconds by rememberSaveable { mutableStateOf(DEFAULT_DURATION_SECONDS) }

    AskBeforeLeaving(
        hasUnsavedChanges = name.isNotEmpty() || icon != DEFAULT_ICON || durationSeconds != DEFAULT_DURATION_SECONDS,
        onLeave = onBack,
        onSaveAndLeave = { onSave(newTask(id, name, icon, durationSeconds)) },
    ) { leave ->
        Scaffold(
            modifier = Modifier.imePadding(),
            containerColor = MaterialTheme.colorScheme.background,
            topBar = {
                ScreenTopBar(
                    onBack = leave,
                    actions = {
                        IconButton(onClick = { onSave(newTask(id, name, icon, durationSeconds)) }) {
                            Icon(painterResource(R.drawable.ic_check), stringResource(R.string.save_task))
                        }
                    },
                )
            },
        ) { innerPadding ->
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .verticalScroll(rememberScrollState())
                    .padding(innerPadding)
                    .padding(start = ScreenMargin, top = TopBarGap, end = ScreenMargin, bottom = ScreenMargin),
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                ScreenHeading(
                    text = stringResource(R.string.new_task_title),
                    modifier = Modifier.padding(bottom = 16.dp),
                )
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.Bottom,
                ) {
                    IconField(icon = icon, onIconChange = { icon = it })
                    NameField(
                        name = name,
                        onNameChange = { name = it },
                        placeholder = stringResource(R.string.task_name_placeholder),
                        modifier = Modifier.weight(1f),
                    )
                }
                DurationField(durationSeconds = durationSeconds, onDurationChange = { durationSeconds = it })
            }
        }
    }
}
