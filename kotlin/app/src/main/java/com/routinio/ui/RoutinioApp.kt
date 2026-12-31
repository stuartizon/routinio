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
import androidx.navigation.NavDestination.Companion.hasRoute
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import androidx.navigation.toRoute
import com.routinio.data.Routine
import java.util.UUID
import kotlinx.serialization.Serializable

// Not private: navigation looks these up by reflection.
@Serializable
internal object HomeRoute

/** A routine's screen. With [isNew], [id] is for a routine that's about to be created. */
@Serializable
internal data class RoutineRoute(val id: String, val isNew: Boolean = false)

/** Always opened from a [RoutineRoute], which stays underneath. */
@Serializable
internal object NewTaskRoute

/** Running the routine with this [id]. Opened from its [RoutineRoute], which stays underneath. */
@Serializable
internal data class RunRoute(val id: String)

/** The draft that belongs to [routineEntry], a routine screen that's open or underneath this one. */
@Composable
private fun routineDraft(routineEntry: NavBackStackEntry): RoutineDraftViewModel =
    viewModel(routineEntry) {
        val route = routineEntry.toRoute<RoutineRoute>()
        RoutineDraftViewModel(
            savedStateHandle = createSavedStateHandle(),
            newRoutine = if (route.isNew) Routine(id = route.id, name = "") else null,
        )
    }

/** Connects the screens to each other and to the saved routines. */
@Composable
fun RoutinioApp(viewModel: RoutinesViewModel = viewModel(factory = RoutinesViewModel.Factory)) {
    val navController = rememberNavController()
    val routines by viewModel.routines.collectAsStateWithLifecycle()

    // Unlike a plain back, this can't leave the home screen if a button is tapped twice.
    fun returnHome() {
        navController.popBackStack(HomeRoute, inclusive = false)
    }

    // Only the first of two quick taps counts. The second could otherwise change which routine the
    // open screen is for, while its draft is still for the first.
    fun openFromHome(route: RoutineRoute) {
        if (navController.currentDestination?.hasRoute<HomeRoute>() == true) navController.navigate(route)
    }

    fun returnToRoutine() {
        navController.popBackStack<RoutineRoute>(inclusive = false)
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
                onOpenRoutine = { routine -> openFromHome(RoutineRoute(routine.id)) },
                onAddRoutine = { openFromHome(RoutineRoute(UUID.randomUUID().toString(), isNew = true)) },
            )
        }
        composable<RoutineRoute> { entry ->
            val id = entry.toRoute<RoutineRoute>().id
            val editing = routineDraft(entry)
            RoutineScreen(
                routine = routines?.find { it.id == id },
                draft = editing.draft,
                isNew = editing.isNew,
                onEdit = editing::startEditing,
                onRename = editing::rename,
                // Edit mode ends only once the change is stored, so the old name can't flash up.
                onSave = { draft -> viewModel.save(draft, onSaved = editing::stopEditing) },
                onSaveAndLeave = ::saveAndReturnHome,
                onAddTask = { navController.navigate(NewTaskRoute) { launchSingleTop = true } },
                onStart = { navController.navigate(RunRoute(id)) { launchSingleTop = true } },
                onBack = ::returnHome,
            )
        }
        composable<NewTaskRoute> { entry ->
            // The routine screen's own draft, so the task becomes one of its unsaved changes.
            val editing = routineDraft(remember(entry) { navController.getBackStackEntry<RoutineRoute>() })
            NewTaskScreen(
                onSave = { task ->
                    editing.addTask(task)
                    returnToRoutine()
                },
                onBack = ::returnToRoutine,
            )
        }
        composable<RunRoute> { entry ->
            val id = entry.toRoute<RunRoute>().id
            routines?.find { it.id == id }?.let { routine ->
                RunScreen(routine = routine, onFinish = ::returnToRoutine, onBack = ::returnToRoutine)
            }
        }
    }
}
