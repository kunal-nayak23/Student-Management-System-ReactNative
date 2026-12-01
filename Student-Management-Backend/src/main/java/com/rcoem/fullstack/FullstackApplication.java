package com.rcoem.fullstack;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;

// UserDetailsServiceAutoConfiguration is excluded: we authenticate with our own JWT filter,
// so Spring must not generate a default in-memory user with a random password.
@SpringBootApplication(exclude = UserDetailsServiceAutoConfiguration.class)
public class FullstackApplication {

    public static void main(String[] args) {
        SpringApplication.run(FullstackApplication.class, args);
    }
}
