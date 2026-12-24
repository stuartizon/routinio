package com.routinio.data

import kotlinx.serialization.Serializable

/** A named group of repeating tasks. [name] may be blank; the UI shows a placeholder for that. */
@Serializable
data class Routine(val id: String, val name: String, val tasks: List<Task> = emptyList())
