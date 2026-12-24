package com.routinio.data

import kotlinx.serialization.Serializable

/** One step of a [Routine]. [name] may be blank; the UI shows a placeholder for that. */
@Serializable
data class Task(val id: String, val name: String, val durationSeconds: Int)
