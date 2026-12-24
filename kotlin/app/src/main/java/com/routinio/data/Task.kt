package com.routinio.data

import kotlinx.serialization.Serializable

/**
 * One step of a [Routine]. [name] may be blank; the UI shows a placeholder for that. [icon] is the
 * name of a task icon, such as "star".
 */
@Serializable
data class Task(val id: String, val name: String, val icon: String, val durationSeconds: Int)

/** How long a task lasts until another duration is picked. */
const val DEFAULT_DURATION_SECONDS = 60

/** A task with the icon every task starts with. */
fun newTask(id: String, name: String, durationSeconds: Int = DEFAULT_DURATION_SECONDS) =
    Task(id = id, name = name, icon = "star", durationSeconds = durationSeconds)
