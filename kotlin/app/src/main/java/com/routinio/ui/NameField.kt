package com.routinio.ui

import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.TextRange
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.TextFieldValue
import com.routinio.R

/**
 * The name field for a routine or task. Opens the keyboard when it first appears, but not on
 * returning to its screen. [leadingIcon] goes before the name, inside the outline.
 */
@Composable
fun NameField(
    name: String,
    onNameChange: (String) -> Unit,
    placeholder: String,
    modifier: Modifier = Modifier,
    leadingIcon: @Composable (() -> Unit)? = null,
) {
    val focus = remember { FocusRequester() }
    // Starts with the cursor after the name, ready to add to it.
    var field by rememberSaveable(stateSaver = TextFieldValue.Saver) {
        mutableStateOf(TextFieldValue(name, selection = TextRange(name.length)))
    }
    var hasOpenedKeyboard by rememberSaveable { mutableStateOf(false) }

    LaunchedEffect(Unit) {
        if (!hasOpenedKeyboard) {
            focus.requestFocus()
            hasOpenedKeyboard = true
        }
    }

    OutlinedTextField(
        value = field.copy(text = name),
        onValueChange = {
            field = it
            onNameChange(it.text)
        },
        modifier = modifier.fillMaxWidth().focusRequester(focus),
        label = { Text(stringResource(R.string.name_label)) },
        placeholder = { Text(placeholder) },
        leadingIcon = leadingIcon,
        singleLine = true,
        shape = MaterialTheme.shapes.large,
        keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Sentences),
    )
}
