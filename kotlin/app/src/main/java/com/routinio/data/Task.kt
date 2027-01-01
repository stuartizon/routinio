package com.routinio.data

import kotlinx.serialization.Serializable

/**
 * One step of a [Routine]. [name] may be blank; the UI shows a placeholder for that. [icon] is the
 * name of a task icon, such as "star".
 */
@Serializable
data class Task(val id: String, val name: String, val icon: String, val durationSeconds: Int)

/** The icon a task has until another is picked. */
const val DEFAULT_ICON = "star"

/** How long a task lasts until another duration is picked. */
const val DEFAULT_DURATION_SECONDS = 60

/** A task with the icon and duration that every task starts with, unless given others. */
fun newTask(
    id: String,
    name: String,
    icon: String = DEFAULT_ICON,
    durationSeconds: Int = DEFAULT_DURATION_SECONDS,
) = Task(id = id, name = name, icon = icon, durationSeconds = durationSeconds)
