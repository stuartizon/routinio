package com.routinio.ui

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.grid.rememberLazyGridState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.SuggestionChip
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.unit.dp
import com.routinio.R
import kotlinx.coroutines.launch

/**
 * All the [taskIcons] under their categories, with a row of shortcuts to each category. Searching
 * replaces these with the icons that match. It fills the height it's given, so that a sheet around
 * it doesn't jump as the results change.
 *
 * [onPick] is called with the name of the tapped icon, with a light vibration.
 */
@Composable
fun IconPicker(selected: String, onPick: (String) -> Unit, modifier: Modifier = Modifier) {
    var query by rememberSaveable { mutableStateOf("") }
    val results = remember(query) { searchTaskIcons(query) }
    val isSearching = query.isNotBlank()
    val gridState = rememberLazyGridState()
    val scope = rememberCoroutineScope()

    Column(modifier.fillMaxSize()) {
        SearchField(
            query = query,
            onQueryChange = {
                query = it
                // Otherwise the grid would stay with the icon that was at the top before.
                gridState.requestScrollToItem(0)
            },
            modifier = Modifier.padding(horizontal = ScreenMargin),
        )
        if (!isSearching) {
            CategoryShortcuts(onOpen = { scope.launch { gridState.animateScrollToItem(headingIndex(it)) } })
        }
        if (results.isEmpty()) {
            Text(
                text = stringResource(R.string.no_icons_found),
                modifier = Modifier
                    .padding(horizontal = ScreenMargin + TextInset, vertical = 24.dp)
                    .semantics { liveRegion = LiveRegionMode.Polite },
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                style = MaterialTheme.typography.bodyLarge,
            )
        } else {
            LazyVerticalGrid(
                columns = GridCells.Adaptive(minSize = 60.dp),
                modifier = Modifier.weight(1f),
                state = gridState,
                contentPadding = PaddingValues(start = ScreenMargin, top = 8.dp, end = ScreenMargin, bottom = 24.dp),
            ) {
                if (isSearching) {
                    items(results, key = { it.name }) { IconChoice(it, it.name == selected, onPick) }
                } else {
                    iconsByCategory.forEach { (category, icons) ->
                        item(key = category, span = { GridItemSpan(maxLineSpan) }) { CategoryHeading(category) }
                        items(icons, key = { it.name }) { IconChoice(it, it.name == selected, onPick) }
                    }
                }
            }
        }
    }
}

private val iconsByCategory: Map<IconCategory, List<TaskIcon>> = taskIcons.groupBy { it.category }

/** Where the heading of [category] is in the grid, counting the headings and icons before it. */
private fun headingIndex(category: IconCategory): Int =
    iconsByCategory.entries.takeWhile { it.key != category }.sumOf { 1 + it.value.size }

@Composable
private fun SearchField(query: String, onQueryChange: (String) -> Unit, modifier: Modifier = Modifier) {
    val focusManager = LocalFocusManager.current
    OutlinedTextField(
        value = query,
        onValueChange = onQueryChange,
        modifier = modifier.fillMaxWidth(),
        label = { Text(stringResource(R.string.search_icons)) },
        leadingIcon = { Icon(painterResource(R.drawable.ic_search), contentDescription = null) },
        trailingIcon = if (query.isEmpty()) {
            null
        } else {
            {
                IconButton(onClick = { onQueryChange("") }) {
                    Icon(painterResource(R.drawable.ic_close), stringResource(R.string.clear_search))
                }
            }
        },
        singleLine = true,
        shape = MaterialTheme.shapes.large,
        keyboardOptions = KeyboardOptions(imeAction = ImeAction.Search),
        // Results already show while typing, so this only has to close the keyboard.
        keyboardActions = KeyboardActions(onSearch = { focusManager.clearFocus() }),
    )
}

@Composable
private fun CategoryShortcuts(onOpen: (IconCategory) -> Unit) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .horizontalScroll(rememberScrollState())
            .padding(start = ScreenMargin, top = 8.dp, end = ScreenMargin),
        horizontalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        iconsByCategory.keys.forEach { category ->
            SuggestionChip(onClick = { onOpen(category) }, label = { Text(category.label) })
        }
    }
}

@Composable
private fun CategoryHeading(category: IconCategory) {
    Text(
        text = category.label,
        modifier = Modifier
            .padding(start = TextInset, top = 16.dp, end = TextInset, bottom = 8.dp)
            .semantics { heading() },
        color = MaterialTheme.colorScheme.onSurface,
        style = MaterialTheme.typography.titleMedium,
    )
}

@Composable
private fun IconChoice(icon: TaskIcon, isSelected: Boolean, onPick: (String) -> Unit) {
    val haptics = LocalHapticFeedback.current
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .height(60.dp)
            .clip(MaterialTheme.shapes.large)
            .background(if (isSelected) MaterialTheme.colorScheme.secondaryContainer else Color.Transparent)
            .selectable(selected = isSelected, role = Role.Button) {
                // The same strength as the duration wheels.
                haptics.performHapticFeedback(HapticFeedbackType.VirtualKey)
                onPick(icon.name)
            }
            .semantics { contentDescription = icon.label },
        contentAlignment = Alignment.Center,
    ) {
        Image(painterResource(icon.picture), contentDescription = null, modifier = Modifier.size(TaskIconSize))
    }
}
