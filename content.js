(function() {
    'use strict';

    // Wait for the DOM to be ready
    document.addEventListener('DOMContentLoaded', function() {
        runShortsFilter();
    });

    // Set up MutationObserver to catch content injected after load
    const observer = new MutationObserver(runShortsFilter);
    observer.observe(document.body, {
        childList: true,
        subtree: true
    });

    function runShortsFilter() {
        // Target YouTube Shorts in search and feed results.
        // Common patterns for Shorts in UI include specific classes or the 'Shorts' badge.
        
        // 1. Hide elements containing "shorts" in their title class or specific container attributes often used by YT
        const shortElements = document.querySelectorAll('ytd-grid-renderer', '.short-thumbnail-container', '[class*="shorts"]');
        
        // Iterate through potential containers and check for Shorts indicators
        const allVideos = Array.from(document.querySelectorAll('*'));

        allVideos.forEach(element => {
            const textContent = element.textContent || '';
            const className = (element.className || '').toLowerCase();
            
            // 2. Check for visual "Shorts" badge usually present on short videos in grid/search
            // Look for elements that act as containers for the red "Shorts" indicator or have specific data attributes
            
            // Robust heuristic: If an element contains text "SHORTS" (often inside a tooltip, icon group) 
            // OR has a class indicating it is a shorts video container.
            
            if (className.includes('shorts') || className.includes('compact-video-renderer')) {
                // More specific check for the Shorts pill/badge if possible
                const shortIndicators = element.querySelectorAll('ytd-thumbnail-overlay-time-status-renderer', 'ytd-annotation'); 
                
                // If this is part of a search feed item (often ytd-grid-renderer children)
                // We specifically hide thumbnails that are clearly Shorts by looking for common shorts container classes in Search/Shorts shelf
                // Since YouTube changes classes, we target the "Short" text overlay or badge icon wrapper.
                
                const shortBadge = element.querySelector('[data-tooltip*="SHORTS"], .short-badge, [aria-label*="Short"]');
                if (shortBadge) {
                    // Hide the parent container of this video card
                    hideVideoContainer(element);
                    return;
                }
            }
            
            // 3. Alternative robust check: Target specific Search Results containers that YT uses for Shorts shelf
            const shelfContainers = document.querySelectorAll('ytd-search-superheader-renderer, ytd-compacted-compact-video-renderer'); 
            // Note: These IDs change frequently, so the text-based and badge detection is often more stable than class lists.

            // 4. Fallback: Hide elements that contain "Shorts" in their accessible title if it indicates a Shorts feed
            const titles = document.querySelectorAll('[aria-label], h1, ytd-video-renderer');
            
            // The most reliable method for Search Results specifically:
            // Shorts usually appear in specific containers (ytd-short-shelf or similar). 
            // We will hide any video card that has a parent with "shorts" context or contains the red shorts icon.
            
            // Check if this element is inside a container we want to clear
            let parent = element.parentElement;
            while (parent) {
                if (parent.classList && (parent.classList.contains('shelf') || parent.id.includes('shorts'))) {
                    parent.style.display = 'none';
                    break;
                }
                parent = parent.parentElement;
            }
        });

        // Specific selector refinement for Search Results:
        // Often Shorts have a specific container class or attribute set on the video thumbnail card.
        // Targeting any element with "shorts" in its ID, Class, or Text.
        
        const shortsBadges = document.querySelectorAll('.video-badge-content, [data-iscards="true"]');
        
        // Hide parent containers of elements with text indicating Short
        const shortTextElements = document.querySelectorAll('[title*="SHORTS"], span[aria-label*="Shorts"], .short-icon');
        
        shortsBadges.forEach(el => {
            if (el.textContent && el.textContent.toLowerCase().includes('short')) {
                hideVideoContainer(el.closest('ytd-video-renderer') || el.closest('.yt-simple-endpoint'));
            }
        });

        // Additional check for Search Results Page specifically:
        // YouTube often renders Shorts in a separate container on the search page.
        const searchShortsShelf = document.querySelectorAll('[data-shelf-id="shorts"], [aria-label*="Shorts"]');
        searchShortsShelf.forEach(shelf => {
            shelf.style.display = 'none';
        });

    }

    function hideVideoContainer(target) {
        // Find the closest container that holds the thumbnail and remove it or hide it
        const parent = target.closest('[class*="video-renderer"], [class*="content"], ytd-grid-renderer');
        if (parent) {
            parent.style.display = 'none';
        } else {
            // If no standard render found, just hide the direct parent card
            const card = target.closest('.yt-simple-endpoint', '.ytd-thumbnail') || target.parentElement;
            if (card && !document.getElementById(card.id)) {
                card.style.display = 'none';
            }
        }
    }

})();
