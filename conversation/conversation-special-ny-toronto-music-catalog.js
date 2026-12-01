(function installNewYorkTorontoSpecialMusicCatalog(globalScope) {
    'use strict';

    const draftReasons = Object.freeze([
        'BR availability requires human audit with an authenticated Spotify market check',
        'exact recording/version and five occurrences require human playback audit'
    ]);
    const verification = () => ({
        spotifyRecordingConfirmed: false,
        brAvailabilityConfirmed: false,
        lrclibRecordingConfirmed: false,
        fiveOccurrencesAudited: false,
        activityPlaybackTested: false
    });
    const rights = () => ({
        usageScope: 'private-course-runtime',
        commercialPublicationApproved: false
    });
    const gap = (id, answer) => ({
        id,
        answer,
        providerAnswer: answer,
        occurrence: 1,
        acceptedAnswers: [answer]
    });

    const newYorkTorontoRecords = [
        {
            id: 'conversation-special-ny-toronto-song-1',
            lessonNumber: 9003,
            songIndex: 0,
            status: 'draft-until-provider-match',
            draftReasons: Object.freeze([
                ...draftReasons,
                'the LRCLIB candidate runs 191 seconds while the Spotify listing runs 190 seconds; confirm the exact playback and five gap occurrences'
            ]),
            song: {
                title: "If I Can't Have You",
                artist: 'Shawn Mendes',
                displayTitle: "If I Can't Have You",
                displayArtist: 'Shawn Mendes',
                version: 'Single version',
                album: 'If I Can’t Have You - Single',
                durationSeconds: 190,
                spotifyId: '6LsAAHotRLMOHfCsSfYCsz',
                brAvailabilityConfirmed: false
            },
            lyrics: {
                provider: 'lrclib',
                lrclibId: 3710323,
                providerTrackName: "If I Can't Have You",
                providerArtistName: 'Shawn Mendes',
                providerDurationSeconds: 191,
                fallback: 'lyricsovh',
                cache: 'sessionStorage',
                checkedAt: '2026-12-01'
            },
            gaps: [
                gap('gap-1', 'means'),
                gap('gap-2', 'without'),
                gap('gap-3', 'thinking'),
                gap('gap-4', 'drink'),
                gap('gap-5', 'write')
            ],
            pedagogy: {
                maxAttempts: 3,
                application: 'Toronto: people and local life'
            },
            verification: verification(),
            rights: rights()
        },
        {
            id: 'conversation-special-ny-toronto-song-2',
            lessonNumber: 9003,
            songIndex: 1,
            status: 'draft-until-provider-match',
            draftReasons,
            song: {
                title: 'Welcome to New York',
                artist: 'Taylor Swift',
                displayTitle: 'Welcome to New York',
                displayArtist: 'Taylor Swift',
                version: 'Welcome to New York',
                album: 'Welcome to New York',
                durationSeconds: 213,
                spotifyId: '10nqz67NQWWa7XPq7ycihi',
                brAvailabilityConfirmed: false
            },
            lyrics: {
                provider: 'lrclib',
                lrclibId: 7982507,
                providerTrackName: 'Welcome To New York',
                providerArtistName: 'Taylor Swift',
                providerDurationSeconds: 213,
                fallback: 'lyricsovh',
                cache: 'sessionStorage',
                checkedAt: '2026-11-30'
            },
            gaps: [
                gap('gap-1', 'waiting'),
                gap('gap-2', 'never'),
                gap('gap-3', 'bright'),
                gap('gap-4', 'soundtrack'),
                gap('gap-5', 'lights')
            ],
            pedagogy: {
                maxAttempts: 3,
                application: 'New York after dark: evening atmosphere and comfort'
            },
            verification: verification(),
            rights: rights()
        },
        {
            id: 'conversation-special-ny-toronto-song-3',
            lessonNumber: 9003,
            songIndex: 2,
            status: 'draft-until-provider-match',
            draftReasons,
            song: {
                title: 'New York City Cops',
                artist: 'The Strokes',
                displayTitle: 'New York City Cops',
                displayArtist: 'The Strokes',
                version: 'New York City Cops',
                album: 'Is This It (UK)',
                durationSeconds: 211,
                spotifyId: '7xuu4ByQkm8qhnwJQk994r',
                brAvailabilityConfirmed: false
            },
            lyrics: {
                provider: 'lrclib',
                lrclibId: 7567240,
                providerTrackName: 'New York City Cops',
                providerArtistName: 'The Strokes',
                providerDurationSeconds: 211,
                fallback: 'lyricsovh',
                cache: 'sessionStorage',
                checkedAt: '2026-11-30'
            },
            gaps: [
                gap('gap-1', 'smart'),
                gap('gap-2', 'night'),
                gap('gap-3', 'stop'),
                gap('gap-4', 'leaving'),
                gap('gap-5', 'bedroom')
            ],
            pedagogy: {
                maxAttempts: 3,
                application: 'Comparing safety, people, and evening plans across both cities'
            },
            verification: verification(),
            rights: rights()
        }
    ];

    newYorkTorontoRecords.sort((left, right) => left.songIndex - right.songIndex);

    const previousRecords = Array.isArray(globalScope.ConversationSpecialMusicCatalog?.records)
        ? globalScope.ConversationSpecialMusicCatalog.records
        : [];
    const records = [...previousRecords, ...newYorkTorontoRecords];
    const byLessonAndSong = new Map(records.map((entry) => [`${entry.lessonNumber}:${entry.songIndex}`, entry]));

    function get(lessonNumber, songIndex) {
        return byLessonAndSong.get(`${Number(lessonNumber)}:${Number(songIndex)}`) || null;
    }

    function validate(entry) {
        const errors = [];
        if (!entry || !['provider-verified', 'draft-until-provider-match'].includes(entry.status)) errors.push('invalid publication status');
        if (!/^[A-Za-z0-9]{22}$/.test(entry?.song?.spotifyId || '')) errors.push('missing exact Spotify track ID');
        if (!Number.isInteger(entry?.lyrics?.lrclibId)) errors.push('missing LRCLIB candidate ID');
        if (entry?.gaps?.length !== 5) errors.push('activity requires exactly five gaps');
        if (entry?.status === 'draft-until-provider-match' && !entry?.draftReasons?.length) errors.push('draft reason missing');
        return { valid: errors.length === 0, errors };
    }

    globalScope.ConversationSpecialMusicCatalog = Object.freeze({
        version: '2026-12-01-ny-toronto-special',
        records: Object.freeze(records),
        get,
        validate
    });
}(window));
