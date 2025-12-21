export default {
    '*.{js,jsx,ts,tsx}': (filenames) => {
        // Filter out files from 'src/new modal ui' directory
        const filteredFilenames = filenames.filter(
            (file) => !file.includes('src/new modal ui')
        );

        if (filteredFilenames.length === 0) {
            return [];
        }

        return [
            `eslint --fix ${filteredFilenames.join(' ')}`,
            `prettier --write ${filteredFilenames.join(' ')}`,
        ];
    },
    '*.{json,css,md}': (filenames) => {
        // Filter out files from 'src/new modal ui' directory
        const filteredFilenames = filenames.filter(
            (file) => !file.includes('src/new modal ui')
        );

        if (filteredFilenames.length === 0) {
            return [];
        }

        return [`prettier --write ${filteredFilenames.join(' ')}`];
    },
};
