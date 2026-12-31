package com.routinio.ui

import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.Icon
import androidx.compose.runtime.Composable
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.dp
import com.routinio.R

/** Space to leave at the end of a scrolling screen, so that the floating button never covers its last item. */
val FloatingButtonClearance = 88.dp

/** The floating + button for adding to the list on a screen. [label] is what a screen reader says. */
@Composable
fun AddButton(label: String, onClick: () -> Unit) {
    FloatingActionButton(onClick = onClick) {
        Icon(painterResource(R.drawable.ic_add), label)
    }
}
