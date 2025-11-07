// ==UserScript==
// @name         Kinopoisk ratings for rutracker.org
// @namespace    dimkinthepro-kinopoisk-rating-rutracker
// @version      2025-09-28
// @description  Add Kinopoisk ratings to table
// @author       https://github.com/dimkinthepro
// @match        https://rutracker.org/forum/viewforum.php?f=*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=rutracker.org
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    async function getPageContent(url) {
        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            return await response.text();
        } catch (error) {
            console.error('Error fetching page content:', error);
            return null;
        }
    }

    function getKinopoiskFilmNumber(content) {
        //src="http://www.kinopoisk.ru/rating/127685.gif"
        let link = content.match('kinopoisk.ru/rating/([0-9]*).gif');
        if (link) {
            return link[1];
        }

        //src="http://rating.kinopoisk.ru/56196.gif"
        link = content.match('kinopoisk.ru/([0-9]*).gif');
        if (link) {
            return link[1];
        }

        link = content.match('kinopoisk.ru/film/([0-9]*)/');
        if (link) {
            return link[1];
        }

        return null;
    }


    const rows = document.querySelectorAll('.vf-table .hl-tr');

    rows.forEach(row => {
        const topic = row.querySelectorAll('.torTopic')[1];
        if (!topic) {
            return;
        }

        const link = topic.getAttribute('href');
        getPageContent(link).then(content => {
            if (content) {
                const filmNumber = getKinopoiskFilmNumber(content);
                if (filmNumber) {
                    const kinopoiskImg = document.createElement('img');
                    kinopoiskImg.src = 'https://rating.kinopoisk.ru/'+ filmNumber +'.gif';
                    kinopoiskImg.alt = 'pic';
                    const rowImage = row.querySelectorAll('.vf-topic-icon-cell')[0];
                    rowImage.appendChild(kinopoiskImg);
                }
            } else {
                console.log('Failed to retrieve page content.');
            }
        });
    });
})();
