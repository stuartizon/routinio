package com.routinio

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import com.routinio.ui.RoutinioApp
import com.routinio.ui.RoutinioTheme

/** The app's only activity. Every screen is a composable hosted here. */
class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            RoutinioTheme {
                RoutinioApp()
            }
        }
    }
}
