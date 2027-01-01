package com.routinio.ui

import androidx.compose.runtime.Composable
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.performSemanticsAction
import com.github.takahirom.roborazzi.ExperimentalRoborazziApi
import com.github.takahirom.roborazzi.captureScreenRoboImage
import com.routinio.data.Routine
import com.routinio.data.newTask
import java.time.Duration
import org.junit.Rule
import org.junit.Test
import org.junit.rules.ExternalResource
import org.junit.runner.RunWith
import org.robolectric.ParameterizedRobolectricTestRunner
import org.robolectric.ParameterizedRobolectricTestRunner.Parameters
import org.robolectric.RuntimeEnvironment
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import org.robolectric.shadows.ShadowSystemClock

/**
 * Compares each main screen with its approved picture in `src/test/screenshots`. A plain test run
 * only draws the screens. `verifyRoborazziDebug` compares them, and `recordRoborazziDebug` replaces
 * the pictures.
 */
@RunWith(ParameterizedRobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = "w360dp-h720dp-xhdpi")
class ScreenshotTest(private val look: Look) {
    enum class Look(val qualifiers: String, val fontScale: Float) {
        LIGHT("+notnight", 1f),
        DARK("+night", 1f),
        LARGE_TEXT("+notnight", 2f),
    }

    // Before the compose rule, which opens the window that these apply to.
    @get:Rule(order = 0)
    val lookRule = object : ExternalResource() {
        override fun before() {
            RuntimeEnvironment.setQualifiers(look.qualifiers)
            RuntimeEnvironment.setFontScale(look.fontScale)
        }
    }

    @get:Rule(order = 1)
    val composeRule = createComposeRule()

    private val morning = Routine(
        id = "1",
        name = "Morning",
        tasks = listOf(
            newTask(id = "a", name = "Shower", icon = "shower", durationSeconds = 600),
            newTask(id = "b", name = "Eat breakfast", icon = "bowl", durationSeconds = 930),
            newTask(
                id = "c",
                name = "Pack a bag for work and check the weather",
                icon = "backpack",
                durationSeconds = 45,
            ),
        ),
    )

    private fun show(screen: @Composable () -> Unit) {
        composeRule.setContent { RoutinioTheme(content = screen) }
    }

    private fun showRoutine(routine: Routine, isEditing: Boolean = false, isNew: Boolean = false) = show {
        RoutineScreen(
            routine = if (isNew) null else routine,
            draft = if (isEditing || isNew) routine else null,
            isNew = isNew,
            onEdit = {},
            onRename = {},
            onSave = {},
            onSaveAndLeave = {},
            onAddTask = {},
            onStart = {},
            onBack = {},
        )
    }

    @OptIn(ExperimentalRoborazziApi::class)
    private fun assertLooksLike(picture: String) {
        composeRule.waitForIdle()
        captureScreenRoboImage("$picture-${look.name.lowercase().replace('_', '-')}.png")
    }

    @Test
    fun `home screen`() {
        val evening = Routine(id = "2", name = "Evening")
        show { HomeScreen(listOf(morning, evening), onOpenRoutine = {}, onAddRoutine = {}) }

        assertLooksLike("home")
    }

    @Test
    fun `home screen without routines`() {
        show { HomeScreen(emptyList(), onOpenRoutine = {}, onAddRoutine = {}) }

        assertLooksLike("home-empty")
    }

    @Test
    fun `new routine`() {
        showRoutine(Routine(id = "3", name = ""), isNew = true)

        assertLooksLike("new-routine")
    }

    @Test
    fun `routine`() {
        showRoutine(morning)

        assertLooksLike("routine")
    }

    @Test
    fun `routine without tasks`() {
        showRoutine(morning.copy(tasks = emptyList()))

        assertLooksLike("routine-empty")
    }

    @Test
    fun `editing a routine`() {
        showRoutine(morning, isEditing = true)

        assertLooksLike("edit-routine")
    }

    @Test
    fun `editing a routine without tasks`() {
        showRoutine(morning.copy(tasks = emptyList()), isEditing = true)

        assertLooksLike("edit-routine-empty")
    }

    @Test
    fun `starting a routine without tasks`() {
        showRoutine(morning.copy(tasks = emptyList()))
        composeRule.onNodeWithContentDescription("Start Morning").performSemanticsAction(SemanticsActions.OnClick)

        assertLooksLike("routine-empty-start")
    }

    @Test
    fun `running a routine`() {
        show { RunScreen(morning, onFinish = {}, onBack = {}) }
        composeRule.onNodeWithContentDescription("Mark task complete").performSemanticsAction(SemanticsActions.OnClick)

        assertLooksLike("run")
    }

    @Test
    fun `pausing a run`() {
        show { RunScreen(morning, onFinish = {}, onBack = {}) }
        composeRule.onNodeWithContentDescription("Pause").performSemanticsAction(SemanticsActions.OnClick)

        assertLooksLike("run-paused")
    }

    @Test
    fun `running over time`() {
        // The longest name and time, which have the least room at the largest font size.
        val packing = morning.tasks.last().copy(durationSeconds = 0)
        show { RunScreen(morning.copy(tasks = listOf(packing)), onFinish = {}, onBack = {}) }
        ShadowSystemClock.advanceBy(Duration.ofSeconds(5400))
        composeRule.mainClock.advanceTimeBy(1000)

        assertLooksLike("run-overtime")
    }

    @Test
    fun `new task`() {
        show { NewTaskScreen(onSave = {}, onBack = {}) }

        assertLooksLike("new-task")
    }

    @Test
    fun `picking a duration`() {
        show { NewTaskScreen(onSave = {}, onBack = {}) }
        // A touch would leave a ripple, which is caught at a different moment each time.
        composeRule.onNodeWithContentDescription("Duration").performSemanticsAction(SemanticsActions.OnClick)

        assertLooksLike("duration-picker")
    }

    @Test
    fun `picking an icon`() {
        show { NewTaskScreen(onSave = {}, onBack = {}) }
        composeRule.onNodeWithContentDescription("Icon").performSemanticsAction(SemanticsActions.OnClick)

        assertLooksLike("icon-picker")
    }

    @Test
    fun `leaving with unsaved changes`() {
        showRoutine(Routine(id = "3", name = ""), isNew = true)
        composeRule.onNodeWithContentDescription("Back").performSemanticsAction(SemanticsActions.OnClick)

        assertLooksLike("unsaved-changes")
    }

    companion object {
        @JvmStatic
        @Parameters(name = "{0}")
        fun looks() = Look.entries
    }
}
