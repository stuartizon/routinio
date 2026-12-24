package com.routinio.ui

import androidx.activity.BackEventCompat
import androidx.compose.animation.EnterTransition
import androidx.compose.animation.ExitTransition
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleOut

private const val FADE_MILLIS = 200
private const val SWIPE_BACK_SCALE = 0.9f

/**
 * How screens replace each other: a quick fade, plus a slight shrink while the user swipes back.
 *
 * These replace the navigation library's defaults, which fade slowly and shrink a screen to 70% on
 * any back, including a press of Android's back button.
 */
object ScreenTransitions {
    val enter: EnterTransition = fadeIn(tween(FADE_MILLIS))
    val exit: ExitTransition = fadeOut(tween(FADE_MILLIS))

    /** [swipeEdge] is the side the swipe started from, or `EDGE_NONE` for a press of the back button. */
    fun backExit(swipeEdge: Int): ExitTransition =
        if (swipeEdge == BackEventCompat.EDGE_NONE) {
            exit
        } else {
            exit + scaleOut(tween(FADE_MILLIS), targetScale = SWIPE_BACK_SCALE)
        }
}
