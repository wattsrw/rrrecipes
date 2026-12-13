import { useEffect } from 'react';

function useWakeLock() {
    useEffect(() => {
        if (!navigator.wakeLock) {
            return;
        }

        let wakeLock: WakeLockSentinel | null = null;
        let isRequesting = false;
        let isActive = true;

        const requestWakeLock = async () => {
            if (!isActive || document.visibilityState !== 'visible' || isRequesting || wakeLock && !wakeLock.released) {
                return;
            }

            isRequesting = true;
            try {
                const sentinel = await navigator.wakeLock.request('screen');
                if (!isActive) {
                    await sentinel.release();
                    return;
                }

                wakeLock = sentinel;
                sentinel.addEventListener('release', () => {
                    if (wakeLock === sentinel) {
                        wakeLock = null;
                    }
                });
            } catch (error) {
                console.warn('Unable to keep the screen awake:', error);
            } finally {
                isRequesting = false;
            }
        };

        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible') {
                void requestWakeLock();
            }
        };

        void requestWakeLock();
        document.addEventListener('visibilitychange', handleVisibilityChange);

        return () => {
            isActive = false;
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            if (wakeLock && !wakeLock.released) {
                void wakeLock.release();
            }
        };
    }, []);
}

export default useWakeLock;
