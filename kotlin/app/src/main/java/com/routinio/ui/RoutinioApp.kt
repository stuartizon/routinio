package com.routinio.ui

import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import kotlinx.serialization.Serializable

// Not private: navigation looks these up by reflection.
@Serializable
internal object HomeRoute

@Serializable
internal object NewRoutineRoute

/** Connects the screens to each other and to the saved routines. */
@Composable
fun RoutinioApp(viewModel: RoutinesViewModel = viewModel(factory = RoutinesViewModel.Factory)) {
    val navController = rememberNavController()
    val routines by viewModel.routines.collectAsStateWithLifecycle()

    // Unlike a plain back, this can't leave the home screen if a button is tapped twice.
    fun returnHome() {
        navController.popBackStack(HomeRoute, inclusive = false)
    }

    NavHost(navController, startDestination = HomeRoute) {
        composable<HomeRoute> {
            HomeScreen(
                routines = routines,
                onAddRoutine = { navController.navigate(NewRoutineRoute) { launchSingleTop = true } },
            )
        }
        composable<NewRoutineRoute> {
            NewRoutineScreen(
                onSave = { routine ->
                    viewModel.save(routine)
                    returnHome()
                },
                onBack = ::returnHome,
            )
        }
    }
}
