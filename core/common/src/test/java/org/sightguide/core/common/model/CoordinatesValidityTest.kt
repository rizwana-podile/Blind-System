package org.sightguide.core.common.model

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class CoordinatesValidityTest {
    @Test
    fun validatesCoordinateRanges() {
        assertTrue(Coordinates(37.7749, -122.4194, accuracyMeters = 3.5f).isValid)
        assertFalse(Coordinates(95.0, 0.0).isValid)
        assertFalse(Coordinates(0.0, Double.NaN).isValid)
    }

    @Test
    fun classifiesNonFiniteAccuracyAsUnknown() {
        assertEquals(Coordinates.AccuracyQuality.UNKNOWN, Coordinates(0.0, 0.0, accuracyMeters = Float.NaN).accuracyQuality)
        assertEquals(Coordinates.AccuracyQuality.UNKNOWN, Coordinates(0.0, 0.0, accuracyMeters = Float.POSITIVE_INFINITY).accuracyQuality)
    }
}
