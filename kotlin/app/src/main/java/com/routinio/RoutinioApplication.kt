package com.routinio

import android.app.Application
import com.routinio.data.RoutineRepository
import com.routinio.data.createRoutineDataStore
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob

/** Holds the objects that live as long as the app does. */
class RoutinioApplication : Application() {
    val routineRepository by lazy {
        val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
        RoutineRepository(createRoutineDataStore(scope) { filesDir.resolve("routines.json") })
    }
}
