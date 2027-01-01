package com.routinio.ui

import androidx.annotation.DrawableRes

/**
 * One of the [taskIcons]. [name] is what's saved as a [com.routinio.data.Task.icon]. [label] is what
 * a screen reader says. Searching looks at the [label], [category] and [keywords].
 */
data class TaskIcon(
    val name: String,
    val label: String,
    val category: IconCategory,
    val keywords: List<String>,
    @param:DrawableRes val picture: Int,
)

/** The groups of icons, in the order they're shown. */
enum class IconCategory(val label: String) {
    GENERAL("General"),
    MORNING_SLEEP("Morning & sleep"),
    HYGIENE("Hygiene"),
    FOOD_DRINK("Food & drink"),
    EXERCISE_WELLNESS("Exercise & wellness"),
    CHORES("Chores"),
    WORK_STUDY("Work & study"),
    OUTDOORS_PETS("Outdoors & pets"),
    RELAX_WELLBEING("Relax & wellbeing"),
    FINANCE_ADMIN("Finance & admin"),
    HEALTH("Health"),
    CLOTHING("Clothing"),
    SOCIAL_OTHER("Social & other"),
}

private val iconsByName = taskIcons.associateBy { it.name }

/** The icon for a [com.routinio.data.Task.icon], or `null` if this version of the app doesn't have it. */
fun taskIcon(name: String): TaskIcon? = iconsByName[name]

/** The icons that match every word of [query], or all of them if it's blank. */
fun searchTaskIcons(query: String): List<TaskIcon> {
    val words = query.split(" ").filter { it.isNotBlank() }
    return taskIcons.filter { icon ->
        val searched = icon.keywords + icon.label + icon.category.label
        words.all { word -> searched.any { it.contains(word, ignoreCase = true) } }
    }
}
