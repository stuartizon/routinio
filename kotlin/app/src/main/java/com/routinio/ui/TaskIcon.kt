package com.routinio.ui

import androidx.annotation.DrawableRes
import com.routinio.R

// The pictures are from Twemoji (CC BY 4.0).
private val taskIcons = mapOf("star" to R.drawable.task_icon_star)

/** The picture for a [com.routinio.data.Task.icon], or `null` if this version of the app doesn't have it. */
@DrawableRes
fun taskIcon(name: String): Int? = taskIcons[name]
