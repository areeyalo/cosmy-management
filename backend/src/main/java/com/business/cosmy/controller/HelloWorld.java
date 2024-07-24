package com.business.cosmy.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/say")
public class HelloWorld {
    @GetMapping("")
    public String hello(
            @RequestParam(value = "name", defaultValue = "", required = false) String name,
            @RequestParam(value = "last") String last) {
        String msg = "Hello World: " + name + " " + last;
        return msg;
    }

}
