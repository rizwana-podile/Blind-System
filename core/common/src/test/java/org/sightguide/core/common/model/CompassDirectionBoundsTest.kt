package org.sightguide.core.common.model

import org.junit.Assert.assertEquals
import org.junit.Test

class CompassDirectionBoundsTest {
    @Test
    fun nonFiniteAzimuthFallsBackToNorth() {
        assertEquals(CompassDirection.NORTH, CompassDirection.fromAzimuth(Float.NaN))
        assertEquals(CompassDirection.NORTH, CompassDirection.fromAzimuth(Float.POSITIVE_INFINITY))
        assertEquals(CompassDirection.NORTH, CompassDirection.fromAzimuth(Float.NEGATIVE_INFINITY))
    }

    @Test
    fun negativeAzimuthWrapsProperly() {
        assertEquals(CompassDirection.WEST, CompassDirection.fromAzimuth(-90f))
        assertEquals(CompassDirection.NORTH, CompassDirection.fromAzimuth(360f))
    }
}
