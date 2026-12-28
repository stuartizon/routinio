package com.routinio.ui

import androidx.compose.foundation.background
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.createSavedStateHandle
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.NavBackStackEntry
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import androidx.navigation.toRoute
import com.routinio.data.Routine
import kotlinx.serialization.Serializable

// Not private: navigation looks these up by reflection.
@Serializable
internal object HomeRoute

@Serializable
internal object NewRoutineRoute

@Serializable
internal data class RoutineRoute(val id: String)

@Serializable
internal data class NewTaskRoute(val routineId: String)

/** The draft that belongs to [routineEntry], a routine screen that's open or underneath this one. */
@Composable
private fun routineDraft(routineEntry: NavBackStackEntry): RoutineDraftViewModel =
    viewModel(routineEntry) { RoutineDraftViewModel(createSavedStateHandle()) }

/** Connects the screens to each other and to the saved routines. */
@Composable
fun RoutinioApp(viewModel: RoutinesViewModel = viewModel(factory = RoutinesViewModel.Factory)) {
    val navController = rememberNavController()
    val routines by viewModel.routines.collectAsStateWithLifecycle()

    // Unlike a plain back, this can't leave the home screen if a button is tapped twice.
    fun returnHome() {
        navController.popBackStack(HomeRoute, inclusive = false)
    }

    fun saveAndReturnHome(routine: Routine) {
        viewModel.save(routine)
        returnHome()
    }

    NavHost(
        navController = navController,
        startDestination = HomeRoute,
        // Shows through while screens fade, so it has to match them.
        modifier = Modifier.background(MaterialTheme.colorScheme.background),
        enterTransition = { ScreenTransitions.enter },
        exitTransition = { ScreenTransitions.exit },
        predictivePopEnterTransition = { ScreenTransitions.enter },
        predictivePopExitTransition = { swipeEdge -> ScreenTransitions.backExit(swipeEdge) },
    ) {
        composable<HomeRoute> {
            HomeScreen(
                routines = routines,
                onOpenRoutine = { routine ->
                    navController.navigate(RoutineRoute(routine.id)) { launchSingleTop = true }
                },
                onAddRoutine = { navController.navigate(NewRoutineRoute) { launchSingleTop = true } },
            )
        }
        composable<NewRoutineRoute> {
            NewRoutineScreen(
                onSave = { routine ->
                    viewModel.save(routine)
                    // Replaces this screen, so going back from the routine leads home.
                    navController.navigate(RoutineRoute(routine.id)) {
                        popUpTo(HomeRoute)
                        launchSingleTop = true
                    }
                },
                onSaveAndLeave = ::saveAndReturnHome,
                onBack = ::returnHome,
            )
        }
        composable<RoutineRoute> { entry ->
            val id = entry.toRoute<RoutineRoute>().id
            val editing = routineDraft(entry)
            RoutineScreen(
                routine = routines?.find { it.id == id },
                draft = editing.draft,
                onEdit = editing::startEditing,
                onRename = editing::rename,
                // Edit mode ends only once the change is stored, so the old name can't flash up.
                onSave = { draft -> viewModel.save(draft, onSaved = editing::stopEditing) },
                onSaveAndLeave = ::saveAndReturnHome,
                onAddTask = { navController.navigate(NewTaskRoute(id)) { launchSingleTop = true } },
                onBack = ::returnHome,
            )
        }
        composable<NewTaskRoute> { entry ->
            val routineId = entry.toRoute<NewTaskRoute>().routineId
            // The routine screen's own draft, so the task becomes one of its unsaved changes.
            val editing = routineDraft(
                remember(entry) { navController.getBackStackEntry(RoutineRoute(routineId)) },
            )
            fun returnToRoutine() {
                navController.popBackStack(RoutineRoute(routineId), inclusive = false)
            }
            NewTaskScreen(
                onSave = { task ->
                    editing.addTask(task)
                    returnToRoutine()
                },
                onBack = ::returnToRoutine,
            )
        }
    }
}
