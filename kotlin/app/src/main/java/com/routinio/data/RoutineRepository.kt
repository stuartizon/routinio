package com.routinio.data

import androidx.datastore.core.CorruptionException
import androidx.datastore.core.DataStore
import androidx.datastore.core.DataStoreFactory
import androidx.datastore.core.Serializer
import java.io.File
import java.io.InputStream
import java.io.OutputStream
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import kotlinx.serialization.SerializationException
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json

/** Everything the app saves, stored as one JSON file. Changing its shape must keep older files readable. */
@Serializable
data class SavedRoutines(val routines: List<Routine> = emptyList())

/** The only way the app reads or changes saved routines. */
class RoutineRepository(private val dataStore: DataStore<SavedRoutines>) {
    val routines: Flow<List<Routine>> = dataStore.data.map { it.routines }

    /** Replaces the routine with the same id, or adds [routine] to the end if there isn't one. */
    suspend fun save(routine: Routine) {
        dataStore.updateData { saved ->
            val isExisting = saved.routines.any { it.id == routine.id }
            saved.copy(
                routines = if (isExisting) {
                    saved.routines.map { if (it.id == routine.id) routine else it }
                } else {
                    saved.routines + routine
                },
            )
        }
    }

    /** Adds [task] to the end of a routine, unless the routine is gone or already has that task. */
    suspend fun addTask(routineId: String, task: Task) {
        dataStore.updateData { saved ->
            saved.copy(
                routines = saved.routines.map { routine ->
                    if (routine.id == routineId && routine.tasks.none { it.id == task.id }) {
                        routine.copy(tasks = routine.tasks + task)
                    } else {
                        routine
                    }
                },
            )
        }
    }
}

/** Opens the store kept in the file [produceFile] returns. Only one may be open per file at a time. */
fun createRoutineDataStore(scope: CoroutineScope, produceFile: () -> File): DataStore<SavedRoutines> =
    DataStoreFactory.create(serializer = SavedRoutinesSerializer, scope = scope, produceFile = produceFile)

private object SavedRoutinesSerializer : Serializer<SavedRoutines> {
    // A backup can be restored into an older version of the app, so fields it doesn't know are skipped.
    private val json = Json { ignoreUnknownKeys = true }

    override val defaultValue = SavedRoutines()

    override suspend fun readFrom(input: InputStream): SavedRoutines =
        try {
            json.decodeFromString(input.readBytes().decodeToString())
        } catch (e: SerializationException) {
            throw CorruptionException("Saved routines can't be read", e)
        }

    override suspend fun writeTo(t: SavedRoutines, output: OutputStream) {
        output.write(json.encodeToString(t).encodeToByteArray())
    }
}
