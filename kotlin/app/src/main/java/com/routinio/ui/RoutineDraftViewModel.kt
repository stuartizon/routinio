package com.routinio.ui

import androidx.compose.runtime.MutableState
import androidx.compose.runtime.mutableStateOf
import androidx.lifecycle.SavedStateHandle
import androidx.lifecycle.ViewModel
import androidx.lifecycle.serialization.saved
import androidx.savedstate.compose.serialization.serializers.MutableStateSerializer
import com.routinio.data.Routine
import kotlinx.serialization.builtins.nullable

/**
 * The unsaved copy of a routine that edit mode changes. It belongs to one visit to the routine
 * screen, so leaving that screen drops it. It survives Android closing the app in the background.
 */
class RoutineDraftViewModel(savedStateHandle: SavedStateHandle) : ViewModel() {
    private val state: MutableState<Routine?> by savedStateHandle.saved(
        serializer = MutableStateSerializer(Routine.serializer().nullable),
    ) { mutableStateOf(null) }

    /** `null` outside edit mode. */
    val draft: Routine? get() = state.value

    fun startEditing(routine: Routine) {
        state.value = routine
    }

    fun rename(name: String) {
        state.value = draft?.copy(name = name)
    }

    fun stopEditing() {
        state.value = null
    }
}
