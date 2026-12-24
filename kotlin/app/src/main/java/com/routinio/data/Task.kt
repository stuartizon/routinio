package com.routinio.data

import kotlinx.serialization.Serializable

/**
 * One step of a [Routine]. [name] may be blank; the UI shows a placeholder for that. [icon] is the
 * name of a task icon, such as "star".
 */
@Serializable
data class Task(val id: String, val name: String, val icon: String, val durationSeconds: Int)

/** A task with the icon and duration every task starts with. */
fun newTask(id: String, name: String) = Task(id = id, name = name, icon = "star", durationSeconds = 60)
