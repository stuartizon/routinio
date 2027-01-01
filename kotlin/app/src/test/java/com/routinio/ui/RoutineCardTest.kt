package com.routinio.ui

import androidx.compose.ui.test.assertHeightIsAtLeast
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.unit.dp
import com.routinio.data.Routine
import com.routinio.data.Task
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner

/** What each routine's card on the home screen says is in it. */
@RunWith(RobolectricTestRunner::class)
class RoutineCardTest {
    @get:Rule
    val composeRule = createComposeRule()

    private val shower = Task(id = "a", name = "Shower", icon = "star", durationSeconds = 600)
    private val breakfast = Task(id = "b", name = "Eat breakfast", icon = "star", durationSeconds = 930)

    private fun showHome(vararg routines: Routine) {
        composeRule.setContent { HomeScreen(routines.toList(), onOpenRoutine = {}, onAddRoutine = {}) }
    }

    /** Checks for one card with both texts, so a screen reader reads them together. */
    private fun assertCard(name: String, summary: String) {
        composeRule.onNode(hasClickAction() and hasText(name) and hasText(summary)).assertIsDisplayed()
    }

    @Test
    fun `each card shows its own task count and total duration`() {
        showHome(
            Routine(id = "1", name = "Morning", tasks = listOf(shower, breakfast)),
            Routine(id = "2", name = "Evening", tasks = listOf(shower)),
        )

        assertCard("Morning", "2 tasks · 25 min 30 sec")
        assertCard("Evening", "1 task · 10 min")
    }

    @Test
    fun `a routine without tasks says so`() {
        showHome(Routine(id = "1", name = "Morning"))

        assertCard("Morning", "No tasks")
    }

    @Test
    fun `each card is a big block, even with little to say`() {
        showHome(Routine(id = "1", name = "Morning"))

        composeRule.onNode(hasClickAction() and hasText("Morning")).assertHeightIsAtLeast(148.dp)
    }
}
