package com.routinio.ui

import androidx.compose.ui.test.ExperimentalTestApi
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.hasSetTextAction
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.v2.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import com.routinio.MainActivity
import com.routinio.RoutinioApplication
import com.routinio.data.Routine
import com.routinio.data.Task
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner

/** Opening a routine from the home screen to see what's in it, using the real activity and storage. */
@OptIn(ExperimentalTestApi::class)
@RunWith(RobolectricTestRunner::class)
class OpenRoutineTest {
    @get:Rule
    val composeRule = createAndroidComposeRule<MainActivity>()

    private val shower = Task(id = "a", name = "Shower", durationSeconds = 600)
    private val breakfast = Task(id = "b", name = "Eat breakfast", durationSeconds = 930)

    private fun open(routine: Routine, shownAs: String = routine.name) {
        val app = composeRule.activity.application as RoutinioApplication
        // Storage may need the main thread, which this test runs on, so blocking here could deadlock.
        // Waiting for the screen to change lets the main thread carry on.
        CoroutineScope(Dispatchers.IO).launch { app.routineRepository.save(routine) }
        composeRule.waitUntilExactlyOneExists(hasText(shownAs))
        composeRule.onNodeWithText(shownAs).performClick()
        composeRule.waitUntilDoesNotExist(hasText("My Routines"))
    }

    @Test
    fun `shows the name, tasks, task count and total duration`() {
        open(Routine(id = "1", name = "Morning", tasks = listOf(shower, breakfast)))

        composeRule.onNodeWithText("Morning").assertIsDisplayed()
        composeRule.onNodeWithText("2 tasks · 25 min 30 sec").assertIsDisplayed()
        composeRule.onNode(hasText("Shower") and hasText("10 min")).assertIsDisplayed()
        composeRule.onNode(hasText("Eat breakfast") and hasText("15 min 30 sec")).assertIsDisplayed()
    }

    @Test
    fun `counts a single task as one task`() {
        open(Routine(id = "1", name = "Morning", tasks = listOf(shower)))

        composeRule.onNodeWithText("1 task · 10 min").assertIsDisplayed()
    }

    @Test
    fun `says so when there are no tasks`() {
        open(Routine(id = "1", name = "Morning"))

        composeRule.onNodeWithText("No tasks yet").assertIsDisplayed()
    }

    @Test
    fun `shows placeholders for blank names`() {
        open(
            Routine(id = "1", name = "", tasks = listOf(shower.copy(name = " "))),
            shownAs = "(Untitled routine)",
        )

        composeRule.onNodeWithText("(Untitled routine)").assertIsDisplayed()
        composeRule.onNodeWithText("(Untitled task)").assertIsDisplayed()
    }

    @Test
    fun `has nothing to type in`() {
        open(Routine(id = "1", name = "Morning", tasks = listOf(shower)))

        composeRule.onNode(hasSetTextAction()).assertDoesNotExist()
    }

    @Test
    fun `back returns to the list`() {
        open(Routine(id = "1", name = "Morning"))

        composeRule.onNodeWithContentDescription("Back").performClick()

        composeRule.waitUntilExactlyOneExists(hasText("My Routines"))
    }
}
