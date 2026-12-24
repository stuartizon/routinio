package com.routinio.data

import java.io.File
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Job
import kotlinx.coroutines.cancelAndJoin
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.test.TestScope
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Rule
import org.junit.Test
import org.junit.rules.TemporaryFolder

class RoutineRepositoryTest {
    @get:Rule
    val folder = TemporaryFolder()

    private val file by lazy { File(folder.root, "routines.json") }

    /** Runs [block] against a fresh repository on the same file, as if the app had been restarted. */
    private suspend fun <T> TestScope.withRestartedApp(block: suspend (RoutineRepository) -> T): T {
        val job = Job()
        val repository = RoutineRepository(createRoutineDataStore(CoroutineScope(coroutineContext + job)) { file })
        return block(repository).also { job.cancelAndJoin() }
    }

    @Test
    fun `starts with no routines`() = runTest {
        assertEquals(emptyList<Routine>(), withRestartedApp { it.routines.first() })
    }

    @Test
    fun `routines survive a restart, in the order they were added`() = runTest {
        val morning = Routine(id = "1", name = "Morning")
        val evening = Routine(id = "2", name = "Evening")

        withRestartedApp {
            it.save(morning)
            it.save(evening)
        }

        assertEquals(listOf(morning, evening), withRestartedApp { it.routines.first() })
    }

    @Test
    fun `saving a routine again replaces it in place`() = runTest {
        withRestartedApp { repository ->
            repository.save(Routine(id = "1", name = "Morning"))
            repository.save(Routine(id = "2", name = "Evening"))
            repository.save(Routine(id = "1", name = "Early morning"))

            assertEquals(listOf("Early morning", "Evening"), repository.routines.first().map { it.name })
        }
    }

    @Test
    fun `reads data written by a newer version of the app`() = runTest {
        file.writeText("""{"routines":[{"id":"1","name":"Morning","colour":"red"}],"version":9}""")

        assertEquals(listOf(Routine(id = "1", name = "Morning")), withRestartedApp { it.routines.first() })
    }

    @Test
    fun `a routine's tasks survive a restart`() = runTest {
        val morning = Routine(
            id = "1",
            name = "Morning",
            tasks = listOf(Task(id = "a", name = "Shower", icon = "star", durationSeconds = 600)),
        )

        withRestartedApp { it.save(morning) }

        assertEquals(listOf(morning), withRestartedApp { it.routines.first() })
    }

    @Test
    fun `a new task joins the end of its routine's list`() = runTest {
        val shower = newTask(id = "a", name = "Shower")
        val breakfast = newTask(id = "b", name = "Eat breakfast")
        val evening = Routine(id = "2", name = "Evening")

        val saved = withRestartedApp {
            it.save(Routine(id = "1", name = "Morning", tasks = listOf(shower)))
            it.save(evening)
            it.addTask(routineId = "1", breakfast)
            it.routines.first()
        }

        assertEquals(listOf(Routine("1", "Morning", listOf(shower, breakfast)), evening), saved)
    }

    @Test
    fun `adding the same task twice keeps one`() = runTest {
        val shower = newTask(id = "a", name = "Shower")

        val saved = withRestartedApp {
            it.save(Routine(id = "1", name = "Morning"))
            it.addTask(routineId = "1", shower)
            it.addTask(routineId = "1", shower)
            it.routines.first()
        }

        assertEquals(listOf(Routine("1", "Morning", listOf(shower))), saved)
    }
}
