package com.routinio.ui

import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider.AndroidViewModelFactory.Companion.APPLICATION_KEY
import androidx.lifecycle.viewModelScope
import androidx.lifecycle.viewmodel.initializer
import androidx.lifecycle.viewmodel.viewModelFactory
import com.routinio.RoutinioApplication
import com.routinio.data.Routine
import com.routinio.data.RoutineRepository
import com.routinio.data.Task
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

/** Gives every screen the saved routines. Shared by the whole activity, so a save outlives the screen that asked for it. */
class RoutinesViewModel(private val repository: RoutineRepository) : ViewModel() {
    /** `null` until the saved routines have loaded, so the empty state doesn't flash up first. */
    val routines: StateFlow<List<Routine>?> =
        repository.routines.stateIn(viewModelScope, SharingStarted.Eagerly, null)

    /** [onSaved] is called once [routines] can be expected to have the change. */
    fun save(routine: Routine, onSaved: () -> Unit = {}) {
        viewModelScope.launch {
            repository.save(routine)
            onSaved()
        }
    }

    fun addTask(routineId: String, task: Task) {
        viewModelScope.launch { repository.addTask(routineId, task) }
    }

    companion object {
        val Factory = viewModelFactory {
            initializer {
                RoutinesViewModel((this[APPLICATION_KEY] as RoutinioApplication).routineRepository)
            }
        }
    }
}
