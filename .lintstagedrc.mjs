export default {
    '*.{js,jsx,ts,tsx}': (filenames) => {
        // Filter out files from 'src/new modal ui' directory
        const filteredFilenames = filenames.filter(
            (file) => !file.includes('src/new modal ui') && !file.includes('src\\new modal ui')
        );

        if (filteredFilenames.length === 0) {
            return [];
        }

        // Return commands without filenames - let them run on staged files
        return [
            'eslint --fix',
            'prettier --write',
        ];
    },
    '*.{json,css,md}': (filenames) => {
        // Filter out files from 'src/new modal ui' directory  
        const filteredFilenames = filenames.filter(
            (file) => !file.includes('src/new modal ui') && !file.includes('src\\new modal ui')
        );

        if (filteredFilenames.length === 0) {
            return [];
        }

        return ['prettier --write'];
    },
};
