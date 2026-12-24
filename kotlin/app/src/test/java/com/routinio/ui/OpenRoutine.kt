package com.routinio.ui

import androidx.compose.ui.test.ExperimentalTestApi
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.AndroidComposeTestRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import com.routinio.MainActivity
import com.routinio.RoutinioApplication
import com.routinio.data.Routine
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

/** Saves [routine] straight to storage, then opens it from the home screen, where it's [shownAs]. */
@OptIn(ExperimentalTestApi::class)
fun AndroidComposeTestRule<*, MainActivity>.openRoutine(routine: Routine, shownAs: String = routine.name) {
    val app = activity.application as RoutinioApplication
    // Storage may need the main thread, which tests run on, so blocking here could deadlock.
    // Waiting for the screen to change lets the main thread carry on.
    CoroutineScope(Dispatchers.IO).launch { app.routineRepository.save(routine) }
    waitUntilExactlyOneExists(hasText(shownAs))
    onNodeWithText(shownAs).performClick()
    waitUntilDoesNotExist(hasText("My Routines"))
}
