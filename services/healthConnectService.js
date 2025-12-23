import {
    initialize,
    requestPermission,
    readRecords,
    getSdkStatus,
    SdkAvailabilityStatus,
} from 'react-native-health-connect';
import { Platform } from 'react-native';

const PERMISSIONS = [
    { accessType: 'read', recordType: 'Steps' },
    { accessType: 'read', recordType: 'Distance' },
    { accessType: 'read', recordType: 'TotalCaloriesBurned' },
];

export const initHealthConnect = async () => {
    if (Platform.OS !== 'android') return false;

    try {
        const status = await getSdkStatus();
        if (status === SdkAvailabilityStatus.SDK_UNAVAILABLE) {
            return 'unavailable';
        }
        if (status === SdkAvailabilityStatus.SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED) {
            return 'update_required';
        }

        const initialized = await initialize();
        return initialized;
    } catch (error) {
        console.error('Health Connect init error:', error);
        return false;
    }
};

export const requestHealthPermissions = async () => {
    if (Platform.OS !== 'android') return false;
    try {
        const granted = await requestPermission(PERMISSIONS);
        return granted;
    } catch (error) {
        console.error('Health Connect permission error:', error);
        return false;
    }
};

export const getTodaySteps = async () => {
    if (Platform.OS !== 'android') return 0;

    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0); // Midnight today
        const now = new Date();

        const result = await readRecords('Steps', {
            timeRangeFilter: {
                operator: 'between',
                startTime: today.toISOString(),
                endTime: now.toISOString(),
            },
        });

        // Aggregate records
        const totalSteps = result.records.reduce((sum, record) => sum + record.count, 0);
        return totalSteps;
    } catch (error) {
        console.error('Error fetching steps:', error);
        return 0;
    }
};
