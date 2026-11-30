export const getDashboardPathByRole = (role) => {
    switch (role) {
        case "admin":
            return "/admin";
        case "employer":
            return "/employer";
        case "jobseeker":
        case "job-seeker":
            return "/job-seeker";
        default:
            return "/login";
    }
};