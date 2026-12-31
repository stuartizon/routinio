package com.routinio.ui

import androidx.compose.runtime.MutableState
import androidx.compose.runtime.mutableStateOf
import androidx.lifecycle.SavedStateHandle
import androidx.lifecycle.ViewModel
import androidx.lifecycle.serialization.saved
import androidx.savedstate.compose.serialization.serializers.MutableStateSerializer
import com.routinio.data.Routine
import com.routinio.data.Task
import kotlinx.serialization.Serializable
import kotlinx.serialization.builtins.nullable

/**
 * The unsaved copy of a routine that edit mode changes, shared by the routine screen and the task
 * screens opened from it. It belongs to the routine screen, so it goes away with that screen and
 * needs no clean-up. It survives Android closing the app in the background.
 *
 * With a [newRoutine], which has never been saved, it starts in edit mode. Otherwise it waits for
 * [startEditing].
 */
class RoutineDraftViewModel(savedStateHandle: SavedStateHandle, newRoutine: Routine? = null) : ViewModel() {
    private val state: MutableState<EditSession?> by savedStateHandle.saved(
        serializer = MutableStateSerializer(EditSession.serializer().nullable),
    ) { mutableStateOf(newRoutine?.let { EditSession(it, isNew = true) }) }

    /** `null` outside edit mode. */
    val draft: Routine? get() = state.value?.draft

    /** Whether [draft] is for a routine that's being created, until its first save. */
    val isNew: Boolean get() = state.value?.isNew == true

    fun startEditing(routine: Routine) {
        state.value = EditSession(routine, isNew = false)
    }

    fun rename(name: String) = change { it.copy(name = name) }

    /** Adds [task] to the end, unless it's already there. */
    fun addTask(task: Task) = change { routine ->
        if (routine.tasks.any { it.id == task.id }) routine else routine.copy(tasks = routine.tasks + task)
    }

    fun stopEditing() {
        state.value = null
    }

    private fun change(edit: (Routine) -> Routine) {
        state.value = state.value?.let { it.copy(draft = edit(it.draft)) }
    }

    @Serializable
    private data class EditSession(val draft: Routine, val isNew: Boolean)
}
