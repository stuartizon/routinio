package com.routinio.ui

import androidx.compose.runtime.Composable
import androidx.compose.ui.res.stringResource
import com.routinio.R
import com.routinio.data.Routine

/** The routine's name, or a placeholder if it's blank. */
@Composable
fun Routine.displayName(): String = name.ifBlank { stringResource(R.string.untitled_routine) }
